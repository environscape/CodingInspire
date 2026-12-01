/* CV2MIDI Companion — Vue 3 global build, no build step required */
const { createApp } = Vue;
const P = window.CV2MIDIProtocol;

const I18N = {
  zh: {
    langName: '中文',
    slogan: 'CV2MIDI Eurorack 映射编辑与同步工具',
    connect: '连接模块', disconnect: '断开模块', fetch: '获取模块配置', upload: '上传全部配置',
    help: '完整帮助', guideTitle: '第一次使用？按下面 6 步操作', guideSub: '关键提示会始终保留在页面中',
    steps: [
      '用 USB 数据线连接模块与电脑，关闭 Arduino 串口监视器、Python Helper 和其他占用串口的软件。',
      '点击「连接模块」，在浏览器弹窗中选择模块对应的 USB Serial / COM 端口。',
      '连接后等待约 10 秒，再长按模块按钮约 5 秒，直到模块 LED 开始闪烁。',
      '等待网页自动收到 P1–P4 四组配置，然后在表格中修改 MIDI 映射。',
      '确认 LED 仍在闪烁，点击「上传全部配置」。上传期间不要断电或拔线。',
      '全部上传成功后等待 10 秒，断开 USB 并重启模块，再装回 Eurorack 机架使用。'
    ],
    helpDetail: '1. 必须使用支持数据传输的 USB 线，并关闭所有可能占用串口的程序。\n\n2. 浏览器没有 Python 版的“刷新端口列表”；点击连接后，请在浏览器自己的端口选择器中找到模块。\n\n3. 模块连接后等待约 10 秒，长按按钮约 5 秒。LED 闪烁表示进入导出模式，模块会自动发送配置，网页不会发送 GET 命令。\n\n4. 四套预设全部收到后即可编辑。相同音符组 ID 的 NOTE_NUMBER、NOTE_ON_OFF 和 NOTE_VEL 属于同一组，同组必须使用相同 MIDI 通道。\n\n5. 上传会覆盖模块中的全部四组预设。请保持 LED 闪烁，不要断电、拔线或重启。\n\n6. 成功后等待 10 秒，再断开 USB 并重启模块。若需要再次读取但没有响应，请重启模块后重试；固件每次启动通常只自动导出一次。',
    browserTitle: '当前环境无法使用 Web Serial',
    browserNoSerial: '请使用桌面版 Chrome 或 Edge 浏览器。Firefox、Safari 和移动端通常不支持本工具所需的 Web Serial API。',
    browserInsecure: '请通过 HTTPS 或 localhost 打开本页面，浏览器才允许安全地访问串口。',
    status: {
      unsupported: '串口不可用', disconnected: '未连接', opening: '正在打开端口',
      boot_wait: '等待模块启动', connected: '串口已连接', closing: '正在断开', error: '连接异常'
    },
    operations: {
      disconnected: '请先连接模块；也可以先编辑下方的 v2.2 本地示例。',
      idle: '串口已就绪。请按上方步骤让模块进入 LED 闪烁的导出模式。',
      wait_export: '等待模块导出配置，请长按按钮直到 LED 闪烁。',
      receiving: '正在接收配置，请勿拔线或重启模块。',
      ready: '四组配置已读取，可以编辑并上传。',
      uploading: '正在逐组上传并等待模块确认，请勿断电或拔线。',
      success: '模块已接收全部配置，请等待 10 秒后断开 USB 并重启模块。',
      failed: '操作未完成，请查看页面提示和通信日志。'
    },
    localNote: '下方初始内容是 v2.2 本地示例，不代表模块 EEPROM 的当前配置。',
    mappingTitle: 'CV 映射配置', mappingSub: '4 套预设 × 8 路 CV；点击表格中的数值或消息类型即可修改',
    preset: '预设', ledNames: ['无灯', '绿灯', '红灯', '黄灯'],
    sourceLocal: '本地示例', sourceRead: '已从模块读取', sourceUploaded: '模块已接收', modified: '已修改',
    cv: 'CV 输入', channel: 'MIDI 通道', type: '消息类型', parameter: '参数',
    ccShort: 'CC 号', groupShort: '组 ID',
    typeNames: ['CONTROL_CHANGE', 'NOTE_NUMBER', 'NOTE_ON_OFF', 'NOTE_VEL'],
    typeHelp: [
      '把 CV 电压映射为 MIDI CC 值。第三个参数是 CC 编号；固件允许 0–255，常用 MIDI CC 通常为 0–127。',
      '把 CV 电压映射为音符编号。第三个参数是音符组 ID；同一个组可放置多个 NOTE_NUMBER，实现多复音。',
      '根据 CV 高低控制同组音符的开关。第三个参数是要控制的音符组 ID。',
      '把 CV 电压映射为同组音符的力度。没有配置 NOTE_VEL 的组使用固件默认力度。'
    ],
    helpTitle2: '消息类型与 v2.2 音符组说明',
    groupHelp: '重要：NOTE_NUMBER、NOTE_ON_OFF、NOTE_VEL 使用相同参数值时属于同一音符组；同组所有行必须使用相同 MIDI 通道，网页会阻止跨通道上传。多复音和组 ID 行为需要 CV2MIDI v2.2 固件，旧固件即使能接受相同数据帧，也不具备这些新语义。',
    validationTitle: '配置中还有需要修正的内容',
    logTitle: '通信与操作日志', clearLog: '清空日志', noLogs: '暂无日志。连接和收发数据会显示在这里。',
    footer: '推荐桌面版 Chrome / Edge · 串口速率 31250 baud · 配置功能需配合 CV2MIDI 导出模式',
    ok: '确定', cancel: '取消', continueSelect: '继续选择', startWait: '开始等待', startUpload: '开始上传', cancelWait: '取消等待',
    confirmTitle: '请确认', progressTitle: '正在与模块同步', received: '已接收', uploaded: '已上传',
    connectGuide: '请先用 <b class="hl">USB 数据线</b> 连接 CV2MIDI 模块和电脑，并关闭 Arduino 串口监视器、Python Helper 及其他占用串口的软件。\n\n点击“继续选择”后，在浏览器弹窗中选择模块对应的 <b class="hl">USB Serial Device / COMx</b>。',
    connectedGuide: '串口连接成功！\n\n请等待约 10 秒，然后长按模块按钮约 5 秒，直到 LED 闪烁。模块会自动把 P1–P4 四组配置发送到网页，无需网页发送读取命令。',
    fetchGuide: '获取配置会用模块中的 P1–P4 覆盖当前页面内容。\n\n点击“开始等待”后，请长按模块按钮约 5 秒，直到 LED 闪烁。若模块之前已经导出过一次且本次没有响应，请重启模块后重试。',
    fetchWaiting: '正在等待模块…\n请长按按钮约 5 秒，直到 LED 闪烁。',
    receiveProgress: n => `正在接收模块配置… ${n}/4\n请勿拔线或重启模块。`,
    fetchTimeout: '暂时没有收到完整的四组配置。\n\n请检查：\n① 模块 LED 是否正在闪烁\n② 是否长按了正确的按钮约 5 秒\n③ 串口是否选对，且没有被其他程序占用\n④ 是否已经完成过一次导出；若是，请重启模块再试\n\n当前页面中已编辑的配置不会因为超时被清空。',
    uploadGuide: '上传会用当前页面的配置覆盖模块中的全部四组预设。\n\n请确认：\n① 模块 LED 仍在闪烁，处于导出模式\n② 四组配置均已检查完毕\n③ 上传过程中不会断电、拔线或重启模块',
    uploadProgress: n => `正在写入并核对模块应答… ${n}/4\n请勿断电、拔线或重启模块。`,
    uploadDone: '全部四组配置已被模块接收！\n\n请等待 10 秒，再断开 USB 并重启 CV2MIDI 模块。重启后可重新读取配置进行核对。',
    connectedToast: '串口已连接，请按提示让模块进入导出模式',
    disconnectedToast: '串口已断开，页面配置已保留',
    deviceLostToast: '模块连接已中断，页面配置已保留',
    connectCancelled: '已取消端口选择',
    connectFail: message => '连接失败：' + message,
    syncToast: '已收到全部四组模块配置',
    uploadToast: '全部四组配置已上传并经模块确认',
    waitCancelled: '已取消等待，当前配置未改变',
    invalidChannel: value => `MIDI 通道需为 1–16 的整数，输入 ${value} 已修正为 1`,
    invalidParam: value => `参数需为 0–255 的整数，输入 ${value} 已修正为 1`,
    editLog: (key, row) => `更新 ${key} → [${row.join(', ')}]`,
    sentLog: (id, frame) => `已发送 ${id} → ${frame}`,
    ackLog: id => `${id} 已被模块接收并核对回显`,
    partialUpload: n => `注意：模块可能已经更新了 ${n}/4 组预设。建议恢复连接后重新上传全部四组。\n\n`,
    ackTimeout: id => `等待 ${id} 的模块应答超时。请确认 LED 仍在闪烁，然后重试。`,
    ackMismatch: id => `${id} 的模块应答与发送内容不一致，已停止上传。`,
    unexpectedAck: '收到非当前上传组的应答，已停止上传。',
    receiveError: message => '串口接收异常：' + message,
    protocolError: message => '无法解析模块数据：' + message,
    firmwareErrors: {
      E1: 'E1：配置前缀无效', E2: 'E2：缺少结束符', E3: 'E3：帧格式错误', E4: 'E4：数据长度不是 25 字节',
      E5: 'E5：预设编号不匹配', E6: 'E6：MIDI 通道超出范围', E7: 'E7：消息类型超出范围', E8: 'E8：参数超出范围'
    },
    recvErr: '模块拒绝了配置帧（Recv err），已停止上传。',
    validation: {
      preset_rows: e => `${e.preset} 必须恰好包含 8 路 CV`,
      row_shape: e => `${e.preset}-CV${e.row + 1} 的配置不完整`,
      integer: e => `${e.preset}-CV${e.row + 1} 必须填写整数`,
      channel: e => `${e.preset}-CV${e.row + 1} 的 MIDI 通道必须为 1–16`,
      type: e => `${e.preset}-CV${e.row + 1} 的消息类型无效`,
      param: e => `${e.preset}-CV${e.row + 1} 的参数必须为 0–255`,
      group_channel: e => `${e.preset}-CV${e.row + 1}：音符组 ${e.groupId} 同时使用了 MIDI 通道 ${e.channels.join('、')}；同组必须统一通道`
    }
  },
  en: {
    langName: 'English',
    slogan: 'Mapping Editor & Sync Tool for the CV2MIDI Eurorack',
    connect: 'Connect Eurorack', disconnect: 'Disconnect', fetch: 'Read Eurorack Config', upload: 'Upload All Configs',
    help: 'Full Guide', guideTitle: 'First time? Follow these 6 steps', guideSub: 'Important instructions remain visible on this page',
    steps: [
      'Connect the Eurorack with a USB data cable. Close Arduino Serial Monitor, Python Helper, and any other app using the port.',
      'Click “Connect Eurorack” and select its USB Serial / COM port in the browser dialog.',
      'Wait about 10 seconds, then hold the Eurorack button for about 5 seconds until its LEDs flash.',
      'Wait for all P1–P4 presets to arrive automatically, then edit the MIDI mappings in the tables.',
      'Keep the LEDs flashing and click “Upload All Configs”. Do not power off or unplug during upload.',
      'After a successful upload, wait 10 seconds, disconnect USB, restart the Eurorack, and reinstall it in your rack.'
    ],
    helpDetail: '1. Use a USB data cable and close every app that might occupy the serial port.\n\n2. A browser cannot scan ports like the Python Helper. After clicking Connect, choose the Eurorack in the browser’s own port picker.\n\n3. Wait about 10 seconds after connecting, then hold the button for about 5 seconds. Flashing LEDs indicate export mode. The Eurorack sends its config automatically; there is no GET command.\n\n4. Edit after all four presets arrive. NOTE_NUMBER, NOTE_ON_OFF, and NOTE_VEL rows with the same group ID belong together and must use the same MIDI channel.\n\n5. Uploading overwrites all four presets. Keep the LEDs flashing and do not power off, unplug, or restart.\n\n6. Wait 10 seconds after success, then disconnect USB and restart. If a later read does not respond, restart the Eurorack; firmware normally exports only once per power cycle.',
    browserTitle: 'Web Serial is unavailable in this environment',
    browserNoSerial: 'Use desktop Chrome or Edge. Firefox, Safari, and mobile browsers generally do not support the Web Serial API required by this tool.',
    browserInsecure: 'Open this page over HTTPS or localhost so the browser can securely access the serial port.',
    status: {
      unsupported: 'Serial unavailable', disconnected: 'Disconnected', opening: 'Opening port',
      boot_wait: 'Waiting for startup', connected: 'Serial connected', closing: 'Disconnecting', error: 'Connection error'
    },
    operations: {
      disconnected: 'Connect the Eurorack first, or edit the local v2.2 examples below.',
      idle: 'Serial is ready. Follow the steps above to enter export mode with flashing LEDs.',
      wait_export: 'Waiting for export. Hold the Eurorack button until its LEDs flash.',
      receiving: 'Receiving configuration. Do not unplug or restart the Eurorack.',
      ready: 'All four presets received. You can edit and upload them.',
      uploading: 'Uploading each preset and checking its ACK. Do not power off or unplug.',
      success: 'All presets received. Wait 10 seconds, disconnect USB, and restart the Eurorack.',
      failed: 'The operation did not complete. Check the messages and communication log.'
    },
    localNote: 'The initial content below is a local v2.2 example, not the current EEPROM contents of your Eurorack.',
    mappingTitle: 'CV Mapping Configuration', mappingSub: '4 presets × 8 CV inputs; edit any number or message type in the tables',
    preset: 'Preset', ledNames: ['LEDs off', 'Green LED', 'Red LED', 'Yellow LED'],
    sourceLocal: 'Local example', sourceRead: 'Read from Eurorack', sourceUploaded: 'Received by Eurorack', modified: 'Modified',
    cv: 'CV Input', channel: 'MIDI Channel', type: 'Message Type', parameter: 'Parameter',
    ccShort: 'CC #', groupShort: 'Group ID',
    typeNames: ['CONTROL_CHANGE', 'NOTE_NUMBER', 'NOTE_ON_OFF', 'NOTE_VEL'],
    typeHelp: [
      'Maps CV to a MIDI CC value. The third parameter is the CC number. Firmware accepts 0–255; standard MIDI CC numbers are usually 0–127.',
      'Maps CV to a note number. The third parameter is a note group ID. Multiple NOTE_NUMBER rows in one group provide polyphony.',
      'Uses the CV level to switch notes in the selected group on or off. The third parameter is the target group ID.',
      'Maps CV to the velocity shared by a note group. Groups without NOTE_VEL use the firmware default velocity.'
    ],
    helpTitle2: 'Message Types & v2.2 Note Groups',
    groupHelp: 'Important: NOTE_NUMBER, NOTE_ON_OFF, and NOTE_VEL rows with the same parameter value belong to one note group. Every row in that group must use the same MIDI channel; cross-channel groups cannot be uploaded. Polyphony and group IDs require CV2MIDI firmware v2.2. Older firmware may accept the same frames but does not implement these semantics.',
    validationTitle: 'Some configuration values need attention',
    logTitle: 'Communication & Activity Log', clearLog: 'Clear Log', noLogs: 'No activity yet. Connection and data events will appear here.',
    footer: 'Desktop Chrome / Edge recommended · 31250 baud · Use CV2MIDI export mode for configuration',
    ok: 'OK', cancel: 'Cancel', continueSelect: 'Continue', startWait: 'Start Waiting', startUpload: 'Start Upload', cancelWait: 'Cancel Waiting',
    confirmTitle: 'Please Confirm', progressTitle: 'Syncing with Eurorack', received: 'Received', uploaded: 'Uploaded',
    connectGuide: 'Connect the CV2MIDI Eurorack with a <b class="hl">USB data cable</b>. Close Arduino Serial Monitor, Python Helper, and every other app using the port.\n\nClick Continue and select the matching <b class="hl">USB Serial Device / COMx</b> in the browser dialog.',
    connectedGuide: 'Serial connected!\n\nWait about 10 seconds, then hold the Eurorack button for about 5 seconds until its LEDs flash. It will automatically send all P1–P4 presets; no read command is sent by this page.',
    fetchGuide: 'Reading replaces the current page content with P1–P4 from the Eurorack.\n\nAfter clicking Start Waiting, hold the button for about 5 seconds until the LEDs flash. If it already exported once and does not respond now, restart the Eurorack and try again.',
    fetchWaiting: 'Waiting for the Eurorack…\nHold the button for about 5 seconds until the LEDs flash.',
    receiveProgress: n => `Receiving configuration… ${n}/4\nDo not unplug or restart the Eurorack.`,
    fetchTimeout: 'A complete set of four presets has not arrived.\n\nCheck:\n1) the LEDs are flashing\n2) you held the correct button for about 5 seconds\n3) the port is correct and not used by another app\n4) export already ran once; restart the Eurorack if necessary\n\nYour current edits are preserved after a timeout.',
    uploadGuide: 'Uploading overwrites ALL four presets in the Eurorack with this page’s configuration.\n\nConfirm:\n1) the LEDs are still flashing (export mode)\n2) all four presets have been reviewed\n3) you will not power off, unplug, or restart during upload',
    uploadProgress: n => `Writing and checking ACK… ${n}/4\nDo not power off, unplug, or restart the Eurorack.`,
    uploadDone: 'All four presets were received by the Eurorack!\n\nWait 10 seconds, disconnect USB, and restart the CV2MIDI Eurorack. You can read the configuration again after restarting to verify it.',
    connectedToast: 'Serial connected. Follow the guide to enter export mode',
    disconnectedToast: 'Serial disconnected. Your page configuration is preserved',
    deviceLostToast: 'Eurorack connection lost. Your page configuration is preserved',
    connectCancelled: 'Port selection cancelled',
    connectFail: message => 'Connection failed: ' + message,
    syncToast: 'All four presets received from the Eurorack',
    uploadToast: 'All four presets uploaded and acknowledged',
    waitCancelled: 'Waiting cancelled. Current configuration unchanged',
    invalidChannel: value => `MIDI channel must be an integer from 1–16; ${value} was corrected to 1`,
    invalidParam: value => `Parameter must be an integer from 0–255; ${value} was corrected to 1`,
    editLog: (key, row) => `Updated ${key} → [${row.join(', ')}]`,
    sentLog: (id, frame) => `Sent ${id} → ${frame}`,
    ackLog: id => `${id} acknowledged and echo verified`,
    partialUpload: n => `Warning: the Eurorack may have updated ${n}/4 presets. Reconnect and upload all four again.\n\n`,
    ackTimeout: id => `Timed out waiting for ${id} ACK. Make sure the LEDs are still flashing, then retry.`,
    ackMismatch: id => `${id} ACK does not match the sent data. Upload stopped.`,
    unexpectedAck: 'Received an ACK for a different preset. Upload stopped.',
    receiveError: message => 'Serial receive error: ' + message,
    protocolError: message => 'Cannot parse Eurorack data: ' + message,
    firmwareErrors: {
      E1: 'E1: invalid frame prefix', E2: 'E2: missing terminator', E3: 'E3: invalid frame format', E4: 'E4: payload is not 25 bytes',
      E5: 'E5: preset ID mismatch', E6: 'E6: MIDI channel out of range', E7: 'E7: message type out of range', E8: 'E8: parameter out of range'
    },
    recvErr: 'The Eurorack rejected the frame (Recv err). Upload stopped.',
    validation: {
      preset_rows: e => `${e.preset} must contain exactly 8 CV rows`,
      row_shape: e => `${e.preset}-CV${e.row + 1} is incomplete`,
      integer: e => `${e.preset}-CV${e.row + 1} must contain integers`,
      channel: e => `${e.preset}-CV${e.row + 1}: MIDI channel must be 1–16`,
      type: e => `${e.preset}-CV${e.row + 1}: invalid message type`,
      param: e => `${e.preset}-CV${e.row + 1}: parameter must be 0–255`,
      group_channel: e => `${e.preset}-CV${e.row + 1}: note group ${e.groupId} uses MIDI channels ${e.channels.join(', ')}; use one channel per group`
    }
  }
};

function savedLanguage() {
  try { return localStorage.getItem('cv2midi_lang') || 'zh'; } catch (error) { return 'zh'; }
}

function clonePresets(presets) {
  const copy = {};
  P.PRESET_IDS.forEach(id => { copy[id] = presets[id].map(row => row.slice()); });
  return copy;
}

createApp({
  template: `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand-wrap">
          <span class="brand">CV2MIDI Companion</span>
          <a class="brand-sub" href="../../index.html">by Coding Inspire</a>
        </div>
        <span class="brand-slogan">{{ L.slogan }}</span>
        <div class="serial-group">
          <span class="connection-pill" :class="statusClass"><i class="status-dot"></i>{{ statusText }}</span>
          <button class="success" :disabled="isConnected || connectionState === 'opening' || connectionState === 'closing'" @click="requestPort">{{ L.connect }}</button>
          <button :disabled="!isConnected" @click="disconnectPort">{{ L.disconnect }}</button>
        </div>
        <div class="lang-switcher" @mouseleave="langMenu = false">
          <button class="lang-toggle" @click="langMenu = !langMenu">{{ L.langName }} ▾</button>
          <div class="lang-menu" :class="{ active: langMenu }">
            <button :class="{ active: lang === 'zh' }" @click="setLang('zh')">中文</button>
            <button :class="{ active: lang === 'en' }" @click="setLang('en')">English</button>
          </div>
        </div>
      </header>

      <main class="workspace">
        <div v-if="!serialSupported" class="browser-warning">
          <strong>{{ L.browserTitle }}</strong>
          {{ hasSerial ? L.browserInsecure : L.browserNoSerial }}
        </div>

        <section class="panel guide-panel">
          <div class="section-heading">
            <h1>{{ L.guideTitle }} <span class="subtle">— {{ L.guideSub }}</span></h1>
            <button class="ghost" @click="openGuide">{{ L.help }}</button>
          </div>
          <ol class="steps">
            <li v-for="(step, index) in L.steps" :key="index" class="step" :class="stepClass(index + 1)">{{ step }}</li>
          </ol>
        </section>

        <section class="panel action-panel">
          <div class="action-status">
            <strong>{{ operationLabel }}</strong>
            <p>{{ L.localNote }}</p>
          </div>
          <span class="firmware-note">CV2MIDI v2.2 · 31250 baud</span>
          <div class="action-buttons">
            <button class="success" :disabled="!canFetch" @click="beginFetch">{{ L.fetch }}</button>
            <button class="primary" :disabled="!canUpload" @click="uploadAll">{{ L.upload }}</button>
          </div>
        </section>

        <div v-if="validationErrors.length" class="validation-summary">
          <strong>{{ L.validationTitle }}</strong>
          <ul><li v-for="(error, index) in validationErrors.slice(0, 6)" :key="index">{{ formatValidationError(error) }}</li></ul>
        </div>

        <section class="mapping-section">
          <div class="mapping-title"><h2>{{ L.mappingTitle }}</h2><p>{{ L.mappingSub }}</p></div>
          <div class="preset-grid">
            <article v-for="(id, presetIndex) in P.PRESET_IDS" :key="id" class="panel preset-card">
              <div class="preset-head">
                <span class="preset-name">{{ id }}</span>
                <span class="led-label"><i class="led" :class="['', 'green', 'red', 'yellow'][presetIndex]"></i>{{ L.ledNames[presetIndex] }}</span>
                <span class="preset-status" :class="presetStatusClass(id)">{{ presetStatus(id) }}</span>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>{{ L.cv }}</th><th>{{ L.channel }}</th><th>{{ L.type }}</th><th>{{ L.parameter }}</th></tr></thead>
                  <tbody>
                    <tr v-for="(row, rowIndex) in presets[id]" :key="rowIndex" :class="{ 'row-error': rowErrors(id, rowIndex).length }">
                      <td><div class="cv-cell"><span class="cv-jack" aria-hidden="true"></span><span class="cv-label">CV{{ rowIndex + 1 }}</span></div></td>
                      <td><input type="number" min="1" max="16" step="1" v-model.number="row[0]" :disabled="editorLocked"
                                 :class="{ invalid: fieldHasError(id, rowIndex, 0) }" @change="onNumberChange(id, rowIndex, 0)"></td>
                      <td><select v-model.number="row[1]" :disabled="editorLocked" :class="{ invalid: fieldHasError(id, rowIndex, 1) }" @change="onTypeChange(id, rowIndex)">
                        <option v-for="type in P.MESSAGE_TYPES" :key="type.value" :value="type.value">{{ type.name }}</option>
                      </select></td>
                      <td><div class="param-cell">
                        <input type="number" min="0" max="255" step="1" v-model.number="row[2]" :disabled="editorLocked"
                               :class="{ invalid: fieldHasError(id, rowIndex, 2) }" @change="onNumberChange(id, rowIndex, 2)">
                        <span class="param-kind">{{ row[1] === 0 ? L.ccShort : L.groupShort }}</span>
                      </div></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-for="(error, errorIndex) in presetErrors(id)" :key="errorIndex" class="row-error-text">{{ formatValidationError(error) }}</div>
            </article>
          </div>
        </section>

        <details class="panel help-panel" open>
          <summary>{{ L.helpTitle2 }}</summary>
          <div class="help-content">
            <div class="type-help-grid">
              <div v-for="(name, index) in L.typeNames" :key="name" class="type-help"><strong>{{ name }}</strong><p>{{ L.typeHelp[index] }}</p></div>
            </div>
            <p class="group-help">{{ L.groupHelp }}</p>
          </div>
        </details>

        <details class="panel log-panel" open>
          <div class="log-head"><summary>{{ L.logTitle }}</summary><button class="ghost" @click="clearLogs">{{ L.clearLog }}</button></div>
          <div class="log-list" ref="logList">
            <div v-if="!logs.length" class="log-empty">{{ L.noLogs }}</div>
            <div v-for="entry in logs" :key="entry.id" class="log-entry" :class="entry.type">
              <span class="log-time">{{ entry.time }}</span><span class="log-source">[{{ entry.source }}]</span><span class="log-message">{{ entry.message }}</span>
            </div>
          </div>
        </details>
        <p class="footer-tip">{{ L.footer }}</p>
      </main>

      <div v-if="confirmState" class="confirm-mask" @click.self="resolveConfirm(false)">
        <div class="confirm-box" role="dialog" aria-modal="true">
          <h2 class="confirm-title">{{ confirmState.title }}</h2>
          <p class="confirm-msg" v-html="confirmState.message"></p>
          <div class="confirm-actions">
            <button v-if="confirmState.showCancel" @click="resolveConfirm(false)">{{ L.cancel }}</button>
            <button class="primary" @click="resolveConfirm(true)">{{ confirmState.okText || L.ok }}</button>
          </div>
        </div>
      </div>

      <div v-if="progressState" class="confirm-mask">
        <div class="confirm-box progress-box" role="status">
          <h2 class="confirm-title">{{ L.progressTitle }}</h2>
          <p class="progress-label">{{ progressState.message }}</p>
          <div class="progress-meta"><span>{{ progressState.operation === 'upload' ? L.uploaded : L.received }} {{ progressState.count }}/4</span><span>{{ progressState.percent }}%</span></div>
          <div class="progress-bar"><span :style="{ width: progressState.percent + '%' }"></span></div>
          <div v-if="progressState.cancelable" class="progress-actions"><button @click="cancelOperation">{{ L.cancelWait }}</button></div>
        </div>
      </div>

      <div v-if="toast.msg" class="toast" :class="toast.type">{{ toast.msg }}</div>
    </div>
  `,
  data() {
    const presets = P.createDefaultPresets();
    return {
      P,
      lang: savedLanguage(),
      langMenu: false,
      presets,
      baseline: Object.fromEntries(P.PRESET_IDS.map(id => [id, JSON.stringify(presets[id])])),
      sources: { P1: 'local', P2: 'local', P3: 'local', P4: 'local' },
      hasSerial: Boolean(navigator.serial),
      secureContext: window.isSecureContext,
      isConnected: false,
      connectionState: navigator.serial ? 'disconnected' : 'unsupported',
      operation: 'idle',
      exportSeen: false,
      pendingPresets: {},
      currentUpload: null,
      completedUploads: 0,
      logs: [],
      logId: 0,
      toast: { msg: '', type: '' },
      confirmState: null,
      progressState: null
    };
  },
  computed: {
    L() { return I18N[this.lang] || I18N.zh; },
    validationErrors() { return P.validatePresets(this.presets); },
    serialSupported() { return this.hasSerial && this.secureContext; },
    dirty() {
      const result = {};
      P.PRESET_IDS.forEach(id => { result[id] = JSON.stringify(this.presets[id]) !== this.baseline[id]; });
      return result;
    },
    editorLocked() { return this.operation === 'receiving' || this.operation === 'uploading'; },
    canFetch() { return this.isConnected && !['wait_export', 'receiving', 'uploading'].includes(this.operation); },
    canUpload() { return this.isConnected && !['wait_export', 'receiving', 'uploading'].includes(this.operation); },
    statusText() { return this.L.status[this.connectionState] || this.connectionState; },
    statusClass() {
      if (this.connectionState === 'error' || this.connectionState === 'unsupported') return 'error';
      if (['opening', 'closing', 'boot_wait'].includes(this.connectionState)) return 'busy';
      return this.isConnected ? 'connected' : '';
    },
    operationLabel() {
      if (!this.isConnected && ['disconnected', 'unsupported', 'error'].includes(this.connectionState)) return this.L.operations.disconnected;
      return this.L.operations[this.operation] || this.L.operations.idle;
    },
    currentStep() {
      if (this.operation === 'success') return 6;
      if (this.operation === 'uploading') return 5;
      if (this.operation === 'wait_export' || this.operation === 'receiving') return 4;
      if (this.exportSeen) return 5;
      if (this.connectionState === 'opening') return 2;
      if (this.isConnected) return 3;
      return 1;
    }
  },
  created() {
    this._port = null;
    this._reader = null;
    this._writer = null;
    this._readLoopPromise = null;
    this._sessionId = 0;
    this._receiveTimer = null;
    this._bootTimer = null;
    this._toastTimer = null;
    this._ackWaiter = null;
    this._confirmResolve = null;
    this._cleaning = false;
    this._closing = false;
  },
  mounted() {
    this.applyLanguage();
    this._onPhysicalDisconnect = event => {
      const eventPort = event.port || event.target;
      if (this._port && (!eventPort || eventPort === this._port)) this.cleanupConnection('lost', false);
    };
    if (navigator.serial) navigator.serial.addEventListener('disconnect', this._onPhysicalDisconnect);
    this.addLog(this.L.localNote);
  },
  beforeUnmount() {
    if (navigator.serial && this._onPhysicalDisconnect) navigator.serial.removeEventListener('disconnect', this._onPhysicalDisconnect);
    this.clearTimers();
    clearTimeout(this._toastTimer);
    if (this._port) this.cleanupConnection('silent', false);
  },
  methods: {
    applyLanguage() {
      document.documentElement.lang = this.lang === 'zh' ? 'zh-CN' : 'en';
      document.title = 'CV2MIDI Companion - Coding Inspire';
    },
    setLang(lang) {
      this.lang = lang;
      this.langMenu = false;
      try { localStorage.setItem('cv2midi_lang', lang); } catch (error) { /* preference only */ }
      this.applyLanguage();
    },
    stepClass(step) {
      if (step < this.currentStep) return 'done';
      if (step === this.currentStep) return 'active';
      return '';
    },
    presetStatus(id) {
      if (this.dirty[id]) return this.L.modified;
      if (this.sources[id] === 'module') return this.L.sourceRead;
      if (this.sources[id] === 'uploaded') return this.L.sourceUploaded;
      return this.L.sourceLocal;
    },
    presetStatusClass(id) {
      if (this.dirty[id]) return 'modified';
      return this.sources[id] === 'local' ? '' : this.sources[id] === 'module' ? 'read' : 'uploaded';
    },
    rowErrors(id, rowIndex) {
      return this.validationErrors.filter(error => error.preset === id && error.row === rowIndex);
    },
    presetErrors(id) {
      const seen = new Set();
      return this.validationErrors.filter(error => {
        if (error.preset !== id) return false;
        const key = [error.code, error.row, error.field, error.groupId].join(':');
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, 12);
    },
    fieldHasError(id, rowIndex, field) {
      return this.validationErrors.some(error => error.preset === id && error.row === rowIndex && (error.field === field || error.code === 'integer'));
    },
    formatValidationError(error) {
      const formatter = this.L.validation[error.code];
      return formatter ? formatter(error) : `${error.preset || ''}: ${error.code}`;
    },
    onNumberChange(id, rowIndex, field) {
      const row = this.presets[id][rowIndex];
      const raw = row[field];
      const value = typeof raw === 'number' ? raw : Number(raw);
      const valid = raw !== '' && Number.isInteger(value) && (field === 0 ? value >= 1 && value <= 16 : value >= 0 && value <= 255);
      if (!valid) {
        row[field] = 1;
        this.showToast(field === 0 ? this.L.invalidChannel(String(raw)) : this.L.invalidParam(String(raw)), 'warn');
      } else {
        row[field] = value;
      }
      this.afterEdit(id, rowIndex);
    },
    onTypeChange(id, rowIndex) { this.afterEdit(id, rowIndex); },
    afterEdit(id, rowIndex) {
      this.addLog(this.L.editLog(`${id}-CV${rowIndex + 1}`, this.presets[id][rowIndex]));
    },
    resetBaseline() {
      this.baseline = Object.fromEntries(P.PRESET_IDS.map(id => [id, JSON.stringify(this.presets[id])]));
    },
    addLog(message, source = 'Helper', type = '') {
      const now = new Date();
      this.logs.push({
        id: ++this.logId,
        time: now.toLocaleTimeString('en-GB', { hour12: false }),
        source,
        message: String(message),
        type
      });
      if (this.logs.length > 200) this.logs.splice(0, this.logs.length - 200);
      this.$nextTick(() => {
        if (this.$refs.logList) this.$refs.logList.scrollTop = this.$refs.logList.scrollHeight;
      });
    },
    clearLogs() { this.logs = []; },
    showToast(message, type = '') {
      clearTimeout(this._toastTimer);
      this.toast = { msg: message, type };
      this._toastTimer = setTimeout(() => { this.toast = { msg: '', type: '' }; }, 4500);
    },
    askConfirm(message, options = {}) {
      if (this._confirmResolve) this.resolveConfirm(false);
      return new Promise(resolve => {
        this._confirmResolve = resolve;
        this.confirmState = {
          title: options.title || this.L.confirmTitle,
          message,
          showCancel: options.showCancel !== false,
          okText: options.okText
        };
      });
    },
    openInfo(message, title) { return this.askConfirm(message, { showCancel: false, title }); },
    resolveConfirm(result) {
      const resolve = this._confirmResolve;
      this._confirmResolve = null;
      this.confirmState = null;
      if (resolve) resolve(result);
    },
    openGuide() { this.openInfo(this.L.helpDetail, this.L.help); },
    showProgress(message, count, operation, cancelable = false) {
      this.progressState = { message, count, operation, cancelable, percent: Math.round(count / 4 * 100) };
    },
    hideProgress() { this.progressState = null; },
    clearTimers() {
      clearTimeout(this._receiveTimer);
      clearTimeout(this._bootTimer);
      this._receiveTimer = null;
      this._bootTimer = null;
    },
    armReceiveTimeout(milliseconds = 10000) {
      clearTimeout(this._receiveTimer);
      this._receiveTimer = setTimeout(() => {
        this._receiveTimer = null;
        if (!['wait_export', 'receiving'].includes(this.operation)) return;
        this.pendingPresets = {};
        this.operation = 'idle';
        this.hideProgress();
        this.openInfo(this.L.fetchTimeout);
      }, milliseconds);
    },
    startReceive() {
      clearTimeout(this._receiveTimer);
      this.pendingPresets = {};
      this.operation = 'wait_export';
      this.showProgress(this.L.fetchWaiting, 0, 'read', true);
      this.armReceiveTimeout(30000);
    },
    cancelOperation() {
      if (!['wait_export', 'receiving'].includes(this.operation)) return;
      clearTimeout(this._receiveTimer);
      this.pendingPresets = {};
      this.operation = 'idle';
      this.hideProgress();
      this.showToast(this.L.waitCancelled);
    },
    async beginFetch() {
      if (!this.canFetch) return;
      if (!(await this.askConfirm(this.L.fetchGuide, { okText: this.L.startWait }))) return;
      if (this.isConnected) this.startReceive();
    },
    async requestPort() {
      if (!this.serialSupported) {
        this.openInfo(this.hasSerial ? this.L.browserInsecure : this.L.browserNoSerial, this.L.browserTitle);
        return;
      }
      if (!(await this.askConfirm(this.L.connectGuide, { okText: this.L.continueSelect }))) return;
      let port = null;
      const session = ++this._sessionId;
      this.connectionState = 'opening';
      this.operation = 'idle';
      try {
        port = await navigator.serial.requestPort();
        await port.open({ baudRate: P.BAUD_RATE, dataBits: 8, stopBits: 1, parity: 'none', bufferSize: 4096 });
        if (session !== this._sessionId) { await port.close(); return; }
        this._port = port;
        this._closing = false;
        this.isConnected = true;
        this.connectionState = 'boot_wait';
        this.exportSeen = false;
        this.operation = 'idle';
        this._readLoopPromise = this.readLoop(port, session);
        this._bootTimer = setTimeout(() => {
          if (session === this._sessionId && this.isConnected) this.connectionState = 'connected';
        }, 6000);
        this.addLog('Serial opened at 31250 baud, 8N1');
        this.showToast(this.L.connectedToast, 'success');
        this.openInfo(this.L.connectedGuide);
      } catch (error) {
        if (port && !this._port) { try { await port.close(); } catch (closeError) { /* not open */ } }
        const cancelled = error && error.name === 'NotFoundError';
        this.isConnected = false;
        this.connectionState = cancelled ? 'disconnected' : 'error';
        this.addLog(cancelled ? this.L.connectCancelled : this.L.connectFail(error.message), 'Helper', cancelled ? '' : 'error');
        if (!cancelled) this.showToast(this.L.connectFail(error.message), 'error');
      }
    },
    async readLoop(port, session) {
      let reader = null;
      let readError = null;
      try {
        if (!port.readable) throw new Error('Serial readable stream is unavailable');
        reader = port.readable.getReader();
        this._reader = reader;
        const decoder = new TextDecoder('utf-8');
        const parser = P.createStreamParser(
          frame => {
            if (session !== this._sessionId) return;
            try { this.handleIncomingFrame(frame); } catch (error) { this.addLog(this.L.protocolError(error.message), 'Module', 'error'); }
          },
          error => this.addLog(this.L.protocolError(error.message), 'Module', 'error')
        );
        while (session === this._sessionId) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) parser.push(decoder.decode(value, { stream: true }));
        }
        parser.push(decoder.decode());
        parser.flush();
      } catch (error) {
        readError = error;
      } finally {
        if (reader) { try { reader.releaseLock(); } catch (error) { /* already released */ } }
        if (this._reader === reader) this._reader = null;
      }
      if (session === this._sessionId && this.isConnected && !this._closing) {
        if (readError) this.addLog(this.L.receiveError(readError.message), 'Module', 'error');
        await this.cleanupConnection('lost', true, readError);
      }
    },
    handleIncomingFrame(frame) {
      if (frame === 'conn') {
        this.exportSeen = true;
        this.addLog('conn — export mode', 'Module', 'success');
        if (this.operation !== 'uploading' && !['wait_export', 'receiving'].includes(this.operation)) this.startReceive();
        return;
      }
      if (/^P[1-4]=/i.test(frame)) {
        this.addLog(frame, 'Module');
        let parsed;
        try { parsed = P.parseConfigFrame(frame); } catch (error) {
          this.addLog(this.L.protocolError(error.message), 'Module', 'error');
          return;
        }
        if (this.operation === 'uploading') return;
        if (!['wait_export', 'receiving'].includes(this.operation)) this.startReceive();
        this.exportSeen = true;
        this.pendingPresets[parsed.presetId] = parsed.rows;
        const count = Object.keys(this.pendingPresets).length;
        this.operation = 'receiving';
        this.showProgress(this.L.receiveProgress(count), count, 'read', true);
        this.armReceiveTimeout(10000);
        if (count === 4) this.completeReceive();
        return;
      }
      if (/^Recv Success/i.test(frame)) {
        this.addLog(frame, 'Module', 'success');
        try {
          const ack = P.parseAckFrame(frame);
          this.handleAck(ack);
        } catch (error) {
          this.addLog(this.L.protocolError(error.message), 'Module', 'error');
          this.rejectAck(error);
        }
        return;
      }
      if (frame === 'Recv err') {
        this.addLog(this.L.recvErr, 'Module', 'error');
        this.rejectAck(new Error(this.L.recvErr));
        return;
      }
      if (/^E[1-8]$/.test(frame)) {
        const message = this.L.firmwareErrors[frame] || frame;
        this.addLog(message, 'Module', 'error');
        this.rejectAck(new Error(message));
        return;
      }
      if (/^S1:/.test(frame) || /^EL/.test(frame)) this.addLog(frame, 'Module');
    },
    completeReceive() {
      const next = clonePresets(this.pendingPresets);
      this.presets = next;
      P.PRESET_IDS.forEach(id => { this.sources[id] = 'module'; });
      this.resetBaseline();
      clearTimeout(this._receiveTimer);
      this.pendingPresets = {};
      this.operation = 'ready';
      this.hideProgress();
      this.showToast(this.L.syncToast, 'success');
      this.addLog(this.L.syncToast, 'Helper', 'success');
    },
    waitForAck(id, expected) {
      return new Promise((resolve, reject) => {
        const waiter = { id, expected, timer: null };
        waiter.resolve = value => {
          clearTimeout(waiter.timer);
          if (this._ackWaiter === waiter) this._ackWaiter = null;
          resolve(value);
        };
        waiter.reject = error => {
          clearTimeout(waiter.timer);
          if (this._ackWaiter === waiter) this._ackWaiter = null;
          reject(error);
        };
        waiter.timer = setTimeout(() => waiter.reject(new Error(this.L.ackTimeout(id))), 5000);
        this._ackWaiter = waiter;
      });
    },
    handleAck(ack) {
      const waiter = this._ackWaiter;
      if (!waiter) return;
      if (ack.presetId !== waiter.id) {
        waiter.reject(new Error(this.L.unexpectedAck));
        return;
      }
      const matches = ack.values.length === waiter.expected.length && ack.values.every((value, index) => value === waiter.expected[index]);
      if (!matches) {
        waiter.reject(new Error(this.L.ackMismatch(waiter.id)));
        return;
      }
      waiter.resolve(ack);
    },
    rejectAck(error) {
      if (this._ackWaiter) this._ackWaiter.reject(error instanceof Error ? error : new Error(String(error)));
    },
    async sendFrame(frame) {
      if (!this._port || !this._port.writable) throw new Error('Serial writable stream is unavailable');
      const writer = this._port.writable.getWriter();
      this._writer = writer;
      try {
        await writer.write(new TextEncoder().encode(frame));
      } finally {
        try { writer.releaseLock(); } catch (error) { /* aborted during disconnect */ }
        if (this._writer === writer) this._writer = null;
      }
    },
    async uploadAll() {
      if (!this.canUpload) return;
      if (this.validationErrors.length) {
        this.openInfo(this.formatValidationError(this.validationErrors[0]), this.L.validationTitle);
        return;
      }
      if (!(await this.askConfirm(this.L.uploadGuide, { okText: this.L.startUpload }))) return;
      if (!this.isConnected) return;
      const session = this._sessionId;
      const snapshot = clonePresets(this.presets);
      this.operation = 'uploading';
      this.completedUploads = 0;
      this.showProgress(this.L.uploadProgress(0), 0, 'upload');
      try {
        for (let index = 0; index < P.PRESET_IDS.length; index++) {
          if (session !== this._sessionId) return;
          const id = P.PRESET_IDS[index];
          const expected = P.flattenPreset(id, snapshot[id]);
          const frame = P.encodePreset(id, snapshot[id]);
          this.currentUpload = id;
          this.addLog(this.L.sentLog(id, frame));
          const ackPromise = this.waitForAck(id, expected);
          await Promise.all([this.sendFrame(frame), ackPromise]);
          if (session !== this._sessionId) return;
          this.completedUploads = index + 1;
          this.addLog(this.L.ackLog(id), 'Module', 'success');
          this.showProgress(this.L.uploadProgress(index + 1), index + 1, 'upload');
          if (index < P.PRESET_IDS.length - 1) await new Promise(resolve => setTimeout(resolve, 100));
        }
        if (session !== this._sessionId) return;
        P.PRESET_IDS.forEach(id => { this.sources[id] = 'uploaded'; });
        this.resetBaseline();
        this.operation = 'success';
        this.hideProgress();
        this.showToast(this.L.uploadToast, 'success');
        this.openInfo(this.L.uploadDone);
      } catch (error) {
        if (session !== this._sessionId) return;
        this.rejectAck(error);
        this.operation = 'failed';
        this.hideProgress();
        this.addLog((this.completedUploads ? this.L.partialUpload(this.completedUploads) : '') + error.message, 'Helper', 'error');
        this.openInfo((this.completedUploads ? this.L.partialUpload(this.completedUploads) : '') + error.message);
      } finally {
        if (session === this._sessionId) this.currentUpload = null;
      }
    },
    async disconnectPort() { await this.cleanupConnection('user', false); },
    async cleanupConnection(reason, fromReadLoop, cause) {
      if (this._cleaning) return;
      if (!this._port && !this.isConnected) return;
      this._cleaning = true;
      this._closing = true;
      ++this._sessionId;
      const port = this._port;
      const reader = this._reader;
      const writer = this._writer;
      const readPromise = this._readLoopPromise;
      this.isConnected = false;
      this.connectionState = reason === 'lost' ? 'error' : 'disconnected';
      this.operation = 'idle';
      this.exportSeen = false;
      this.pendingPresets = {};
      this.currentUpload = null;
      this.clearTimers();
      this.hideProgress();
      this.rejectAck(new Error('Serial disconnected'));
      try { if (reader) await reader.cancel(); } catch (error) { /* stream may already be closed */ }
      if (!fromReadLoop && readPromise) { try { await readPromise; } catch (error) { /* handled by read loop */ } }
      if (writer) {
        try { await writer.abort(); } catch (error) { /* stream may already be closed */ }
        try { writer.releaseLock(); } catch (error) { /* released by sendFrame */ }
      }
      if (port) { try { await port.close(); } catch (error) { /* physical disconnect can close it first */ } }
      this._port = null;
      this._reader = null;
      this._writer = null;
      this._readLoopPromise = null;
      this._closing = false;
      this._cleaning = false;
      if (reason === 'user') {
        this.addLog(this.L.disconnectedToast);
        this.showToast(this.L.disconnectedToast);
      } else if (reason === 'lost') {
        this.addLog(this.L.deviceLostToast + (cause ? ': ' + cause.message : ''), 'Helper', 'error');
        this.showToast(this.L.deviceLostToast, 'error');
      }
    }
  }
}).mount('#app');
