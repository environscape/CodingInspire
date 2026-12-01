(function (root) {
  'use strict';

  const BAUD_RATE = 31250;
  const PRESET_IDS = ['P1', 'P2', 'P3', 'P4'];
  const MESSAGE_TYPES = [
    { value: 0, name: 'CONTROL_CHANGE' },
    { value: 1, name: 'NOTE_NUMBER' },
    { value: 2, name: 'NOTE_ON_OFF' },
    { value: 3, name: 'NOTE_VEL' }
  ];

  // CV2Midi_v2.2.ino 中的四套代码默认配置。
  // 页面会明确标注为本地示例，不会将其误认为模块 EEPROM 的当前内容。
  const DEFAULT_PRESETS = {
    P1: [
      [1, 1, 0], [1, 2, 0], [1, 3, 0],
      [1, 1, 1], [1, 2, 1], [1, 3, 1],
      [1, 1, 2], [1, 2, 2]
    ],
    P2: [
      [2, 1, 0], [2, 1, 0], [2, 1, 0], [2, 1, 0],
      [2, 1, 0], [2, 1, 0], [2, 2, 0], [2, 3, 0]
    ],
    P3: [
      [1, 0, 1], [1, 0, 2], [1, 0, 3], [2, 0, 4],
      [2, 0, 5], [2, 0, 6], [3, 0, 7], [4, 0, 8]
    ],
    P4: [
      [1, 2, 0], [2, 2, 1], [3, 2, 2], [4, 2, 3],
      [5, 2, 4], [6, 2, 5], [7, 2, 6], [8, 2, 7]
    ]
  };

  class ProtocolError extends Error {
    constructor(code, message, details) {
      super(message || code);
      this.name = 'ProtocolError';
      this.code = code;
      this.details = details || {};
    }
  }

  function cloneRows(rows) {
    return rows.map(row => row.slice());
  }

  function createDefaultPresets() {
    const presets = {};
    PRESET_IDS.forEach(id => { presets[id] = cloneRows(DEFAULT_PRESETS[id]); });
    return presets;
  }

  function validatePreset(rows, presetId, checkGroups) {
    const errors = [];
    const id = presetId || 'P1';
    if (!Array.isArray(rows) || rows.length !== 8) {
      return [{ code: 'preset_rows', preset: id }];
    }

    rows.forEach((row, rowIndex) => {
      if (!Array.isArray(row) || row.length !== 3) {
        errors.push({ code: 'row_shape', preset: id, row: rowIndex });
        return;
      }
      row.forEach((value, field) => {
        if (!Number.isInteger(value)) {
          errors.push({ code: 'integer', preset: id, row: rowIndex, field, value });
        }
      });
      if (!Number.isInteger(row[0]) || row[0] < 1 || row[0] > 16) {
        errors.push({ code: 'channel', preset: id, row: rowIndex, field: 0, value: row[0] });
      }
      if (!Number.isInteger(row[1]) || row[1] < 0 || row[1] > 3) {
        errors.push({ code: 'type', preset: id, row: rowIndex, field: 1, value: row[1] });
      }
      if (!Number.isInteger(row[2]) || row[2] < 0 || row[2] > 255) {
        errors.push({ code: 'param', preset: id, row: rowIndex, field: 2, value: row[2] });
      }
    });

    if (checkGroups !== false) {
      const groups = new Map();
      rows.forEach((row, rowIndex) => {
        if (!Array.isArray(row) || row.length !== 3 || row[1] === 0) return;
        if (!Number.isInteger(row[0]) || !Number.isInteger(row[2])) return;
        if (!groups.has(row[2])) groups.set(row[2], []);
        groups.get(row[2]).push({ channel: row[0], row: rowIndex });
      });
      groups.forEach((entries, groupId) => {
        const channels = [...new Set(entries.map(entry => entry.channel))];
        if (channels.length > 1) {
          entries.forEach(entry => {
            errors.push({
              code: 'group_channel',
              preset: id,
              row: entry.row,
              field: 0,
              groupId,
              channels
            });
          });
        }
      });
    }
    return errors;
  }

  function validatePresets(presets) {
    const errors = [];
    PRESET_IDS.forEach(id => {
      errors.push(...validatePreset(presets && presets[id], id, true));
    });
    return errors;
  }

  function flattenPreset(presetId, rows) {
    const id = String(presetId || '').toUpperCase();
    const presetNumber = PRESET_IDS.indexOf(id) + 1;
    if (!presetNumber) throw new ProtocolError('preset_id', 'Unknown preset: ' + presetId);
    const errors = validatePreset(rows, id, true);
    if (errors.length) {
      throw new ProtocolError('validation', 'Preset validation failed', { errors });
    }
    const values = [presetNumber];
    rows.forEach(row => values.push(row[0], row[1], row[2]));
    return values;
  }

  function encodePreset(presetId, rows) {
    const id = String(presetId || '').toUpperCase();
    const values = flattenPreset(id, rows);
    const hex = values.map(value => value.toString(16).padStart(2, '0')).join('');
    if (hex.length !== 50) throw new ProtocolError('hex_length', 'Encoded payload must be 50 HEX characters');
    return id + '#' + hex + ';';
  }

  function parseDecimalValues(payload, count) {
    if (typeof payload !== 'string' || !payload.trim()) {
      throw new ProtocolError('data_format', 'Empty numeric payload');
    }
    const parts = payload.split(',');
    if (parts.length !== count) {
      throw new ProtocolError('data_length', 'Expected ' + count + ' values, got ' + parts.length, {
        expected: count,
        actual: parts.length
      });
    }
    const values = parts.map(part => {
      const text = part.trim();
      if (!/^\d+$/.test(text)) throw new ProtocolError('data_format', 'Non-numeric value: ' + text);
      const value = Number(text);
      if (!Number.isSafeInteger(value) || value > 255) {
        throw new ProtocolError('data_range', 'Value outside 0-255: ' + text);
      }
      return value;
    });
    return values;
  }

  function valuesToRows(values, presetId) {
    const id = String(presetId || '').toUpperCase();
    const expectedNumber = PRESET_IDS.indexOf(id) + 1;
    if (!expectedNumber || values[0] !== expectedNumber) {
      throw new ProtocolError('preset_mismatch', 'Preset prefix and payload ID do not match', {
        preset: id,
        value: values[0]
      });
    }
    const rows = [];
    for (let index = 0; index < 8; index++) {
      const offset = 1 + index * 3;
      rows.push([values[offset], values[offset + 1], values[offset + 2]]);
    }
    const errors = validatePreset(rows, id, false);
    if (errors.length) {
      throw new ProtocolError('validation', 'Module configuration is invalid', { errors });
    }
    return rows;
  }

  function parseConfigFrame(frame) {
    if (typeof frame !== 'string') return null;
    const text = frame.trim();
    if (!/^P[1-4]=/i.test(text)) return null;
    const match = text.match(/^P([1-4])=([^;]*);$/i);
    if (!match) throw new ProtocolError('frame_format', 'Invalid module configuration frame', { raw: text });
    const id = 'P' + match[1];
    const values = parseDecimalValues(match[2], 25);
    return { presetId: id, values, rows: valuesToRows(values, id), raw: text };
  }

  function parseAckFrame(frame) {
    if (typeof frame !== 'string') return null;
    const text = frame.trim();
    if (!/^Recv Success/i.test(text)) return null;
    const match = text.match(/^Recv Success ([^;]*);$/i);
    if (!match) throw new ProtocolError('ack_format', 'Invalid ACK frame', { raw: text });
    const values = parseDecimalValues(match[1], 25);
    if (values[0] < 1 || values[0] > 4) {
      throw new ProtocolError('ack_preset', 'ACK contains an invalid preset ID');
    }
    valuesToRows(values, 'P' + values[0]);
    return { presetId: 'P' + values[0], values, raw: text };
  }

  // 将任意分块的串口文本切分为完整帧。配置帧和 ACK 以分号结束，
  // conn / S1 / 错误码等日志以换行结束；同时兼容二者末尾的 CRLF。
  function createStreamParser(onFrame, onError) {
    let buffer = '';
    const MAX_BUFFER = 16384;

    function emit(raw) {
      const text = raw.replace(/\r/g, '').trim();
      if (text) onFrame(text);
    }

    function push(chunk) {
      buffer += chunk;
      while (buffer.length) {
        const newline = buffer.indexOf('\n');
        const semicolon = buffer.indexOf(';');
        if (semicolon >= 0 && (newline < 0 || semicolon < newline)) {
          emit(buffer.slice(0, semicolon + 1));
          buffer = buffer.slice(semicolon + 1);
          continue;
        }
        if (newline >= 0) {
          emit(buffer.slice(0, newline));
          buffer = buffer.slice(newline + 1);
          continue;
        }
        break;
      }
      if (buffer.length > MAX_BUFFER) {
        buffer = buffer.slice(-1024);
        if (onError) onError(new ProtocolError('buffer_overflow', 'Serial receive buffer overflow'));
      }
    }

    function flush() {
      if (buffer.trim()) emit(buffer);
      buffer = '';
    }

    return { push, flush };
  }

  root.CV2MIDIProtocol = {
    BAUD_RATE,
    PRESET_IDS,
    MESSAGE_TYPES,
    DEFAULT_PRESETS,
    ProtocolError,
    createDefaultPresets,
    validatePreset,
    validatePresets,
    flattenPreset,
    encodePreset,
    parseConfigFrame,
    parseAckFrame,
    createStreamParser
  };
})(typeof window !== 'undefined' ? window : globalThis);
