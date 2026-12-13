// Local UI state and reusable controls
const $ = (s) => document.querySelector(s),
  modal = $('dialog')
const routes = words(
  'overview alerts personnel seat-sensor geofence registration devices checklists archives master-data enterprises reports',
)
const names = words(
  '监管总览 预警处置中心 人员识别与变动 座椅感应预警 电子围栏预警 上牌年检监管 设备台账 点检内容 记录存档 基础数据查看 企业维度统计 县/镇违规报表',
)
const roles = words(
  '省级演示视角 市级账号·福州市监管员 县级账号·福州市·鼓楼区监管员 镇级账号·鼓楼区·东街街道监管员',
)
const icons = [
  'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  'M12 3 1 21h22zM12 9v5m0 3v.5',
  'M4 21v-3q0-5 8-5t8 5v3M12 3a4 4 0 1 0 .01 0',
  'M4 3l3 14h13v-4H10L8 3zM10 17v4m7-4v4',
  'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6 3V6',
  'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-7 8 2 2 4-4',
  'M3 15V9h4V4h5l3 6v6H3M17 3v15h5M6 16a2 2 0 1 0 .01 0M13 16a2 2 0 1 0 .01 0',
  'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 14l3 3 5-6',
  'M2 4h20v5H2zM4 9v11h16V9m-11 4h6',
  'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
  'M3 21V3h12v18M15 9h6v12H2M7 8h4m-4 5h4m-4 5h4',
  'M3 3v18h19M8 16v-6m5 6V5m5 11v-3',
  'M12 2l9 3v6q0 7-9 11-9-4-9-11V5zM8 11l3 3 5-5',
  'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 3 4 0',
  'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  'M12 22Q-4 5 12 2q16 3 0 20M12 7a3 3 0 1 0 .01 0',
]
const icon = (i) => `<svg class="icon" viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>`
let role = 0,
  path = root.slice(0, 1),
  view,
  tab = 0,
  page = 0,
  F = {},
  saved = {},
  scope,
  depth,
  actions = [],
  timer
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const act = (fn) => 'onclick="event.stopPropagation();actions[' + (actions.push(fn) - 1) + ']()"'
const btn = (name, fn, cls = '') =>
  `<button ${name === '×' ? 'aria-label="关闭"' : ''} class="${cls || 'btn btn-sm'}" ${act(fn)}>${name}</button>`
const many = (a, fn) => a.map(fn).join('')
const unique = (a) => [...new Set(a)]
const count = (a, fn) => a.filter(fn).length
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) + '%' : '—')
const savedTabs = {}
function badge(t) {
  const c = [
    '高危 未处理 高风险 已超期 超期违规使用 发现异常 已过期',
    '中危 中风险 即将到期 未按时点检 待补录',
    '处理中 提示 待机',
    '在用 有效 已闭环 低风险 已签封 合格 在线 识别通过 已绑定',
  ].findIndex((x) => words(x).includes(t))
  return `<span class="badge ${['danger', 'warning', 'info', 'success'][c] || 'neutral'}">${t}</span>`
}
function toast(t) {
  clearTimeout(timer)
  $('output').textContent = t
  $('output').hidden = false
  timer = setTimeout(() => ($('output').hidden = true), 3200)
}
function reset() {
  F = saved[view] = {}
  page = 0
  render()
}
const periods = words('本月 本季度 本年度')
const fields = {
  product: ['产品品类', products],
  brand: ['示例品牌', brands],
  run: ['运行状态', runs],
  exam: ['年检状态', exams],
  bind: ['上牌绑定', words('已绑定 待补录')],
  type: ['预警类型', types],
  level: ['严重度', levels],
  status: ['处置状态', states],
  check: ['点检结论', checks],
  shift: ['班次', words('早班前 中班前')],
  file: ['档案类型', files],
  month: ['归档月份', words('2026-12 2026-11 2026-10 2026-06')],
  risk: ['风险等级', risks],
  industry: ['行业类型', industries],
  sort: ['排序方式', words('违规次数降序 设备数降序 年检合规率升序'), true],
  cycle: ['统计周期', periods, true],
}
const pending = (d) => d.status === states[0],
  closed = (d) => d.status === states[2],
  valid = (d) => exams.indexOf(d.exam) < 2
// Overview and reports share one aggregation path.
function stats(list) {
  const alerts = list.filter((d) => d.cat >= 0 && d.period <= period())
  const n = list.length,
    use = count(list, (d) => d.run === runs[0]),
    issues = alerts.filter((d) => d.violation),
    v = issues.length,
    ok = count(list, valid)
  return {
    list,
    n,
    use,
    rate: pct(use, n),
    ok,
    pass: pct(ok, n),
    alerts,
    a: alerts.length,
    v,
    issues,
    parts: types.slice(0, 4).map((_, i) => count(issues, (d) => d.cat === i)),
    done: pct(count(alerts, closed), alerts.length),
    companies: unique(list.map((d) => d.company)).length,
    risk: risks[v / n > 0.34 ? 0 : v / n > 0.23 ? 1 : 2],
  }
}
function groups(list, level) {
  const map = new Map()
  for (const d of list) {
    const key = d.path.slice(1, level + 1).join(' / ')
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(d)
  }
  return Array.from(map, ([key, rows]) => ({
    ...stats(rows),
    key,
    title: rows[0].path[level],
    industry: rows[0].industry,
    company: rows[0].company,
    area: rows[0].area,
  }))
}
const empty = () =>
  `<center>${icon(8)}<p>当前辖区与筛选条件下暂无记录（示例）</p>${btn('重置筛选条件', () => reset())}</center>`
function paginate(rows, draw, size = 12) {
  if (!rows.length) return empty()
  const pages = Math.ceil(rows.length / size)
  page = Math.min(pages - 1, page)
  return (
    draw(rows.slice(page * size, (page + 1) * size)) +
    `<div class="pages">共 ${rows.length} 条示例记录 · 第 ${page + 1}/${pages} 页 ${
      page
        ? btn('上一页', () => {
            page--
            render()
            $('.table-wrap,.wall')?.scrollIntoView({ block: 'center' })
          })
        : ''
    }${many(
      Array.from(
        { length: Math.min(5, pages) },
        (_, i) => Math.max(0, Math.min(page - 2, pages - 5)) + i,
      ),
      (i) =>
        btn(
          i + 1,
          () => {
            page = i
            render()
            $('.table-wrap,.wall')?.scrollIntoView({ block: 'center' })
          },
          i === page ? 'primary' : '',
        ),
    )}${
      page + 1 < pages
        ? btn('下一页', () => {
            page++
            render()
            $('.table-wrap,.wall')?.scrollIntoView({ block: 'center' })
          })
        : ''
    }</div>`
  )
}
function table(labels, rows, cells, open, total = null, cls = '') {
  const tr = (values, tag = 'td') =>
    many(
      values,
      (x) =>
        `<${tag} class="${typeof x === 'number' || String(x).endsWith('%') ? 'num' : ''}">${x}</${tag}>`,
    )
  return `<div class="table-wrap"><table aria-label="${names[view]}" class="data-table ${cls}"><thead><tr>${tr(words(labels), 'th')}</tr></thead><tbody>${many(rows, (d) => `<tr ${act(() => open(d))}>${tr(cells(d))}</tr>`)}</tbody>${total ? '<tfoot><tr>' + tr(total) + '</tr></tfoot>' : ''}</table></div>`
}
const link = (t) => '<b>' + t + '</b>'
const latest = (a, b) => b.time.localeCompare(a.time)
const compliance = '照片仅以标准化矢量占位图演示留存流程，不含任何真实人脸数据'
const checkTime = (d) =>
  d.check === checks[2] ? '未点检' : '2026-12-13 ' + (d.shift === '早班前' ? '07:30' : '12:30')
function photo(d, part = false) {
  return `<svg class="photo" viewBox="0 0 480 300"><rect width="480" height="300" fill="#E9EFF6"/><rect x="9" y="9" width="462" height="282" fill="none" stroke="#B8C7DC" stroke-dasharray="5 4"/>
 <g fill="none" stroke="#8FA4C2" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M160 92V65H187M293 65H320V92M160 180V207H187M293 207H320V180"/>
 ${part ? '<g transform="translate(180 78) scale(5)" stroke-width="1"><path d="' + icons[6] + '"/></g>' : '<circle cx="240" cy="114" r="33"/><path d="M183 192Q191 145 240 154Q289 145 297 192Z"/>'}</g>
 <g fill="#365779" font-size="15"><text x="20" y="36">${part ? '点检异常' : d.cat === 0 ? d.scene : '识别通过'}</text><text x="460" y="36" text-anchor="end">${d.id}　${d.plate}</text>
 <text x="20" y="248">${part ? checkTime(d) : capture(d)}</text><text x="460" y="248" text-anchor="end">示例占位图（非真实人脸）</text><text x="20" y="278" font-size="13">${compliance}</text></g></svg>`
}
const capture = (d) => (d.cat === 0 ? d.time : '2026-12-13 08:15:00')
function mapSVG(d, track = true) {
  const x = d.sub === 1 ? 292 : 405 + (d.distance % 32),
    y = 112 + (d.distance % 48)
  return `<svg class="map" viewBox="0 0 480 260"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" fill="none" stroke="#dce5ef"/></pattern><pattern id="stripes" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#fecaca"/></pattern></defs>
 <rect width="480" height="260" fill="url(#grid)"/><path d="M40 54H340L369 100V208H40Z" fill="#1b4b8a12" stroke="#1b4b8a" stroke-width="2" stroke-dasharray="7 4"/>
 <rect x="246" y="82" width="96" height="88" fill="url(#stripes)" stroke="#dc685c"/>
 <text x="53" y="78" fill="#1b4b8a">备案作业围栏区</text><text x="255" y="103" fill="#b42318">厂内禁行区</text>
 ${
   track
     ? `<path d="M78 170L167 128L210 190H280L${x} ${y}" stroke="#d92d20" stroke-width="3" stroke-dasharray="6 4" fill="none"/><circle cx="78" cy="170" r="6" fill="#079455"/>
 <g fill="#d92d20"><circle cx="${x}" cy="${y}" r="15" opacity=".18"/><circle cx="${x}" cy="${y}" r="6"/><text x="320" y="30">偏离 ${d.distance} m · ${d.seconds} s</text></g>`
     : ''
 }
 <text x="18" y="242" fill="#4a5a70">示例围栏示意 · 非真实地理坐标${track ? '　　绿点 起点　红点 报警' : ''}</text></svg>`
}
function listPanel(title, keys, rows, labels, cells, open, preview) {
  const data = rows.filter(match)
  sheet = { title, labels, rows: data, cells }
  return panel(
    title,
    (keys ? filters(keys) : view === 7 ? btn('打印空点检模板', blank) : view === 9 ? filters('q') : '') +
      paginate(
        data,
        (slice) => (preview ? preview(slice[0]) : '') + table(labels, slice, cells, open),
        preview ? 6 : 12,
      ),
  )
}
function alarms() {
  const population = scope.filter(
    (d) =>
      (!F.brand || d.brand === F.brand) &&
      (!F.product || d.product === F.product) &&
      (!F.cycle || d.period <= period()),
  )
  const cat = view - 2,
    all = population.filter((d) => d.cat >= 0 && (cat < 0 || d.cat === cat)).sort(latest)
  const a = all.length
  const common = (d) => [d.time, d.area, d.company, d.plate],
    end = (d) => [badge(d.status), link(closed(d) ? '查看闭环' : '去处置')]
  fields.scene = [['事件类型', '触发类型', '越界类型'][cat], scenes[cat]]
  if (view === 1)
    return (
      kpis(
        '全部预警 未处理 处理中 已闭环',
        [a, ...states.map((t) => count(all, (d) => d.status === t))],
        [],
        [],
      ) +
      listPanel(
        '预警工单',
        'type level status brand q',
        all,
        '预警编号 触发时间 行政区划 使用企业 号牌/品牌 预警类型 预警摘要 严重度 处置状态 操作',
        (d) =>
          [d.ticket, ...common(d), d.type, d.scene, badge(d.level), ...end(d)].map((v, i) =>
            i === 4 ? '<span style="white-space:nowrap">' + v + '</span>' + '<br>' + d.brand : v,
          ),
        alertDetail,
      )
    )
  if (view === 2) {
    const records = population
      .filter((d) => d.cat <= 0)
      .sort((a, b) => capture(b).localeCompare(capture(a)))
    const today = records.filter((d) => capture(d).startsWith('2026-12-13'))
    fields.scene[1] = [...scenes[0], '识别通过']
    const state = (d) => (d.cat < 0 ? badge('识别通过') : badge(d.status))
    const data = records.filter((d) => !(F.status && d.cat < 0) && match(d))
    const labels = '抓拍时间 行政区划 所属企业 场内号牌 识别人员 核验结果 处置状态'
    const cells = (d) => [capture(d), d.area, d.company, d.plate, d.name, d.scene, state(d)]
    sheet = { labels, rows: data, cells }
    return (
      kpis('今日身份核验人次 核验通过率 人员异常变动预警数 照片留存归档数', [
        today.length,
        pct(
          count(today, (d) => d.cat < 0),
          today.length,
        ),
        a,
        records.length,
      ]) +
      tabs('身份识别与异常变动记录 抓拍照片留存墙') +
      panel(
        tab ? '抓拍照片留存墙' : '核验记录',
        filters('scene status q') +
          paginate(
            data,
            (slice) =>
              tab
                ? '<div class="wall">' +
                  many(slice, (d) =>
                    btn(
                      photo(d) + '<p>' + d.company + ' · ' + d.name + '</p>保留 180 天　' + state(d),
                      () => alertDetail(d),
                      'tile',
                    ),
                  ) +
                  '</div>'
                : '<div class="persons">' +
                  table(
                    '留存 ' + labels + ' 操作',
                    slice,
                    (d) => [photo(d), ...cells(d), btn('查看详情', () => alertDetail(d), 'text')],
                    (d) => ($('.preview').innerHTML = personPreview(d)),
                  ) +
                  '<div class="preview">' +
                  personPreview(slice[0]) +
                  '</div></div>',
            tab ? 8 : 10,
          ),
      ) +
      '<aside>' +
      compliance +
      '</aside>'
    )
  }
  if (view === 3)
    return (
      kpis('座椅感应监测终端在线数 累计感应预警 离座未停/滑行高危预警 传感器异常/疑似短接', [
        count(scope, (d) => d.online === '在线'),
        a,
        count(all, (d) => d.sub < 2),
        count(all, (d) => d.sub === 2),
      ]) +
      listPanel(
        '感应预警列表',
        'scene level status brand q',
        all,
        '触发时间 行政区划 企业名称 场内号牌 产品/品牌 触发场景 持续时长 传感器状态 处置状态 操作',
        (d) => [
          ...common(d),
          d.product + '<br>' + d.brand,
          d.scene,
          d.seconds + ' 秒',
          sensor(d),
          ...end(d),
        ],
        alertDetail,
      )
    )
  return (
    kpis('已划定电子围栏数 累计越界预警 驶出厂区高危越界 驶入禁行区预警', [
      stats(scope).companies,
      a,
      count(all, (d) => d.sub === 2),
      count(all, (d) => d.sub === 1),
    ]) +
    listPanel(
      '越界预警与轨迹',
      'scene status area q',
      all,
      '越界时间 行政区划 企业名称 场内号牌 围栏名称 越界类型 偏离/停留 处置状态 操作',
      (d) => [...common(d), d.fence, d.scene, d.distance + ' m / ' + d.seconds + ' s', ...end(d)],
      alertDetail,
      (d) => '<div id="diagram">' + diagram(d) + '</div>',
    )
  )
}
const sensor = (d) => ['未感应', '未感应', '疑似短接', '离线'][d.sub]
const diagram = (d) =>
  mapSVG(d) +
  '<div><h3>' +
  d.fence +
  '</h3>' +
  d.company +
  '　' +
  d.plate +
  '<p>' +
  d.time +
  '　' +
  d.scene +
  '</p>' +
  badge(d.status) +
  btn('放大查看取证', () => alertDetail(d)) +
  btn('处置本条', () => alertDetail(d), 'primary') +
  '</div>'
function ledger() {
  const filtered = scope.filter(
      (d) => (!F.brand || d.brand === F.brand) && (!F.product || d.product === F.product),
    ),
    s = stats(filtered),
    bound = (d) => d.bind === '已绑定'
  if (view === 5)
    return (
      kpis('已上牌绑定设备 年检有效率 30天内即将到期 超期未检/违规使用预警', [
        count(filtered, bound),
        pct(
          count(filtered, (d) => d.exam === exams[0]),
          s.n,
        ),
        count(filtered, (d) => d.exam === exams[1]),
        s.n - s.ok,
      ]) +
      listPanel(
        '上牌年检绑定台账',
        'exam bind brand q',
        scope.slice().sort((a, b) => Number(b.cat === 3) - Number(a.cat === 3)),
        '场内号牌 使用登记证编号 所属企业 行政区划 产品品类/品牌 上次检验 检验截止日 绑定状态 合规预警状态 操作',
        (d) => [
          d.plate,
          d.license,
          d.company,
          d.area,
          d.product + '<br>' + d.brand,
          d.last,
          d.due,
          badge(d.bind),
          badge(d.exam),
          d.cat === 3 ? btn('处置违规', () => alertDetail(d), 'text') : link('查看检验单'),
        ],
        (d) => device(d),
      )
    )
  return (
    kpis('在册叉车总数 当前在用设备 停用检修 绑定年检正常数', [
      s.n,
      s.use,
      count(filtered, (d) => d.run === runs[2]),
      count(filtered, (d) => bound(d) && d.exam === exams[0]),
    ]) +
    listPanel(
      '叉车设备台账',
      'product brand run exam q',
      scope,
      '设备编号 场内号牌 产品品类 品牌/型号 所属企业 行政区划 额定起重量 运行状态 上牌年检状态 近30天预警 操作',
      (d) => [
        d.id,
        d.plate,
        d.product,
        d.brand + ' / ' + d.model,
        d.company,
        d.area,
        d.weight,
        badge(d.run),
        badge(d.exam),
        Number(d.cat >= 0 && d.time >= '2026-11-14'),
        link('档案详情'),
      ],
      (d) => device(d),
    )
  )
}
function checklist() {
  const filtered = scope.filter(
      (d) => (!F.brand || d.brand === F.brand) && (!F.product || d.product === F.product),
    ),
    n = filtered.length,
    done = count(filtered, (d) => d.check !== checks[2])
  return (
    tabs('日常点检执行记录 点检标准项清单') +
    (tab
      ? listPanel(
          '特种设备叉车点检标准项清单（参考模板）',
          '',
          standards.map((_, i) => i),
          '序号 分类 检查部位 点检标准内容 异常判定依据 是否必检项',
          (i) => [
            i + 1,
            ['机械', '安全终端', '外观', '驾驶室'][Math.floor(i / 3)],
            standards[i],
            criteria[i],
            failures[i],
            '是',
          ],
          (i) =>
            drawer(
              standards[i],
              info({
                关联异常: i === 3 ? count(filtered, (d) => d.cat === 4) : 0,
                标准: criteria[i],
                异常判定: failures[i],
                必检: '是',
              }),
            ),
        )
      : kpis('今日应检设备 已点检数 点检完成率 发现异常项数', [
          n,
          done,
          pct(done, n),
          count(filtered, (d) => d.cat === 4),
        ]) +
        listPanel(
          '今日执行记录',
          'check shift area q',
          scope,
          '点检时间 班次 场内号牌 所属企业 行政区划 点检人 检查项数 异常项摘要 点检结论 操作',
          (d) => [
            checkTime(d),
            d.shift,
            d.plate,
            d.company,
            d.area,
            d.check === checks[2] ? '—' : d.name,
            d.check === checks[2] ? '0/12' : '12/12',
            d.cat === 4 ? d.scene : '—',
            badge(d.check),
            link('查看点检表'),
          ],
          checkDetail,
        ))
  )
}
function archiveRows(list) {
  const rows = []
  for (const d of list) {
    const add = (i, date) =>
      rows.push({
        ...d,
        source: d,
        file: files[i],
        archive: 'DA-' + i + '-' + d.id,
        date,
        month: date.slice(0, 7),
      })
    if (d.cat >= 0 && closed(d)) add(0, d.finish || d.time)
    if (d.cat < 1) add(1, capture(d))
    if (d.cat === 2) add(2, d.time)
    if (d.cat === 1) add(3, d.time)
    add(4, '2026-12-01')
    add(5, '2026-12-13')
  }
  return rows
}
function archives() {
  const rows = archiveRows(scope)
  return (
    kpis('全部归档记录 预警处置闭环档案 人员照片留存批次 年检与点检月度卷宗', [
      rows.length,
      ...files.slice(0, 2).map((x) => count(rows, (d) => d.file === x)),
      scope.length * 2,
    ]) +
    listPanel(
      '归档台账',
      'file month area q',
      rows,
      '归档编号 档案类型 归档时间 所属行政区 关联企业 关联设备 留存方式/有效期 完整性校验 操作',
      (d) => [
        d.archive,
        d.file,
        d.date,
        d.area,
        d.company,
        d.id,
        d.file === files[1] ? '影像 / 180 天' : '电子 / 3 年',
        badge('已签封'),
        link('在线查阅') + ' ' + btn('模拟导出', () => archivePreview(d), 'text'),
      ],
      archiveDetail,
    )
  )
}
function master() {
  const head = tabs('行政区划字典 作业人员资质库 设备分类与品牌目录 围栏与感应终端目录')
  if (!tab) {
    sheet = {
      labels: '行政区划 纳管企业 在册设备',
      rows: groups(scope, 3),
      cells: (g) => [g.key, g.companies, g.n],
    }
    const tree = (p) =>
      many(unique(scope.filter((d) => within(d, p)).map((d) => d.path[p.length])), (k, i) => {
        const next = [...p, k],
          jump = btn('进入该辖区态势 ›', () => go(0, {}, 0, next), 'text')
        return next.length === 4
          ? '<p>' + k + jump + '</p>'
          : '<details ' +
              (!i ? 'open' : '') +
              '><summary>' +
              k +
              '</summary>' +
              jump +
              tree(next) +
              '</details>'
      })
    return (
      head +
      panel(
        '行政区划字典（只读）',
        '<div class="tree">依据：2024 福建省行政区划 · 镇街按示例覆盖范围展示<h3>' +
          path.join(' › ') +
          '</h3>' +
          (depth === 3 ? btn('进入该辖区态势 ›', () => go(0)) : tree(path)) +
          '</div>',
      )
    )
  }
  if (tab === 1)
    return (
      head +
      listPanel(
        '作业人员资质库（只读）',
        '',
        scope,
        '人员编号 脱敏姓名 所属企业 行政区划 作业人员证号 发证/有效期 资质状态',
        (d) => [
          d.person,
          d.name,
          d.company,
          d.area,
          d.cert,
          qualification(d),
          badge(licensed(d) ? '有效' : '已过期'),
        ],
        (d) => device(d, 1),
      )
    )
  if (tab === 2)
    return (
      head +
      listPanel(
        '设备分类与品牌目录（只读）',
        '',
        products,
        '品类代码 产品品类 检验周期 示例品牌',
        (p) => ['FC-0' + (products.indexOf(p) + 1), p, '1 年', brands.join(' / ')],
        (p) =>
          drawer(
            p,
            info({ 品牌: brands.join(' / '), 检验周期: '1 年' }) +
              btn('在设备台账中查看', () => go(6, { product: p })),
          ),
      )
    )
  if (F.quick === '围栏目录')
    return (
      head +
      listPanel(
        '备案围栏目录（每家企业一个）',
        'q',
        groups(scope, 4),
        '企业名称 行政区划 围栏配置 终端数',
        (g) => [g.company, g.area, g.list[0].fence, g.n],
        (g) => terminalDetail(g.list.find((d) => d.cat === 2) || g.list[0]),
      )
    )
  return (
    head +
    listPanel(
      '围栏与感应终端目录（只读）',
      '',
      scope,
      '终端编号 企业名称 行政区划 围栏配置 场内号牌 终端状态',
      (d) => ['T-' + d.id, d.company, d.area, d.fence, d.plate, badge(d.online)],
      terminalDetail,
    )
  )
}
const licensed = (d) => !(d.cat === 0 && [1, 4].includes(d.sub))
const qualification = (d) => (licensed(d) ? '2024-01 / 2028-01' : '2022-01 / 2026-01')
function enterprises() {
  const rows = groups(scope, 4)
  rows.sort((a, b) =>
    F.sort === fields.sort[1][1]
      ? b.n - a.n
      : F.sort === fields.sort[1][2]
        ? a.ok / a.n - b.ok / b.n
        : b.v - a.v,
  )
  return (
    kpis('纳管企业总数 合规优良企业 重点关注企业（中风险） 高风险约谈企业（高违规）', [
      rows.length,
      ...risks
        .slice()
        .reverse()
        .map((t) => count(rows, (d) => d.risk === t)),
    ]) +
    listPanel(
      '企业合规排行',
      'risk industry sort q',
      rows,
      '企业名称（示例） 行政区划 在册叉车 持证作业员 在用率 年检合规率 本月预警数 违规次数 风险评级 操作',
      (g) => [
        g.company,
        g.area,
        g.n,
        count(g.list, licensed),
        g.rate,
        g.pass,
        g.a,
        g.v,
        badge(g.risk),
        link('企业画像'),
      ],
      profile,
    )
  )
}

const registration = (d) =>
  info({
    使用登记证: d.license,
    绑定状态: badge(d.bind),
    上次检验: d.last,
    检验截止: d.due,
    合规状态: badge(d.exam),
  })
const checkBody = (d) =>
  '<h3>' +
  d.shift +
  ' · ' +
  checkTime(d) +
  '　' +
  badge(d.check) +
  '</h3>' +
  info(
    Object.fromEntries(
      standards.map((t, i) => [
        t,
        d.check === checks[2]
          ? '未点检'
          : i === 3 && d.cat === 4
            ? badge('发现异常') + ' ' + d.scene
            : '✓ ' + criteria[i],
      ]),
    ),
  ) +
  (d.cat === 4 ? photo(d, true) : '')
function checkDetail(d) {
  drawer(
    '每日点检表',
    base(d) + checkBody(d) + (d.cat === 4 ? btn('关联工单', () => alertDetail(d)) : ''),
  )
}
function device(d, i = 0) {
  drawer(
    '单车档案 · ' + d.id,
    segment(words('基础参数与上牌绑定 绑定作业人员 近期点检记录 历史预警与违规'), i, (j) =>
      device(d, j),
    ) +
      base(d) +
      [
        info({ 入册月份: d.added, 型号: d.model, 额定起重量: d.weight, 运行状态: badge(d.run) }) +
          registration(d),
        info({
          核验留存: d.cat <= 0 ? btn('查看核验留存', () => alertDetail(d), 'text') : '暂无留存',
          人员编号: d.person,
          脱敏证号: d.cert,
          发证及有效期: qualification(d),
          资质状态: licensed(d) ? '有效' : '已过期',
        }),
        checkBody(d),
        d.cat < 0 ? '暂无预警记录' : ticket(d),
      ][i],
  )
}
const ticket = (d) =>
  btn(d.time + '　' + d.scene + '　' + badge(d.status), () => alertDetail(d), 'ticket')
function profile(g) {
  const dist = (a) =>
    a.map((x) => x + ' ' + count(g.list, (d) => [d.brand, d.product].includes(x)) + ' 台').join('　')
  const recent = g.list.filter((d) => d.cat >= 0 && d.time >= '2026-11-14' && d.violation)
  drawer(
    '企业画像',
    info({
      企业名称: g.company,
      所属区域: g.area,
      行业类型: g.industry,
      风险等级: badge(g.risk),
      品牌分布: dist(brands),
      品类分布: dist(products),
    }) +
      '<h3>近 30 天违规明细</h3>' +
      (many(recent, ticket) || '暂无违规') +
      '<h3>待闭环工单</h3>' +
      (many(
        g.list.filter((d) => d.cat >= 0 && !closed(d)),
        ticket,
      ) || '暂无待办') +
      '<h3>关联车辆</h3>' +
      many(g.list, (d) => btn(d.plate, () => device(d))),
    btn('查看该企业全部归档', () => go(8, { q: g.company }), 'primary'),
  )
}
function summary(g) {
  drawer(
    g.key + ' · 辖区违规汇总',
    info({ 企业数: g.companies, 在册设备: g.n, 在用设备: g.use, 违规次数: g.v, 闭环率: g.done }) +
      companyLinks(g.list),
    btn('下钻至该辖区总览 →', () => go(0, shared(), 0, ['福建省', ...g.key.split(' / ')]), 'primary'),
  )
}
function timeline(d) {
  const stage = states.indexOf(d.status)
  const times = [
    d.time,
    d.accept || (!pending(d) ? d.time : '待受理'),
    d.finish || (closed(d) ? d.time : '待复核'),
  ]
  return (
    '<div class="stepper">' +
    many(words('预警触发 监管受理 复核闭环'), (t, i) => {
      const state = i < stage || closed(d) ? 'done' : i === stage ? 'current' : 'todo'
      return `<div class="step ${state}"><span class="step-dot">${state === 'done' ? '✓' : i + 1}</span><div><div class="step-title">${t}</div><div class="step-time mono">${times[i]}</div></div></div>`
    }) +
    '</div>' +
    (closed(d) ? info({ 处置措施: esc(d.measure), 复核结果: esc(d.review) }) : '')
  )
}
function alertDetail(d) {
  if (d.cat < 0) return drawer('身份核验留存', base(d) + photo(d) + '<p>' + compliance + '</p>')
  if (view === 4 && d.cat === 2 && $('#diagram')) $('#diagram').innerHTML = diagram(d)
  const proof = () =>
    [
      () => photo(d),
      () =>
        '<h3>触发瞬间状态</h3>' +
        info({
          座椅压力: sensor(d),
          行驶速度: d.sub === 3 ? '未知' : d.sub === 1 ? '4 km/h' : '0 km/h',
          手刹状态: d.sub === 3 ? '未知' : '未锁止',
          熄火状态: d.sub === 3 ? '未知' : '未熄火',
          异常持续: d.seconds + ' 秒',
        }),
      () => mapSVG(d),
      () => registration(d) + '<p>近期运行记录：' + d.time + '</p>',
      () => photo(d, true),
    ][d.cat]()
  const advance = () => {
    if (pending(d)) {
      d.status = states[1]
      d.accept = '2026-12-13 16:00:00'
    } else {
      const [measure, review] = Array.from(modal.querySelectorAll('textarea'), (el) => el.value.trim())
      if (!measure || !review) {
        modal.querySelectorAll('textarea')[measure ? 1 : 0].focus()
        modal.querySelector('aside').textContent = '请完整填写处置措施和复核结果'
        return
      }
      Object.assign(d, { measure, review, status: states[2], finish: '2026-12-13 16:30:00' })
    }
    modal.close()
    render()
    alertDetail(d)
  }
  drawer(
    '预警处置 · ' + d.ticket,
    '<h3>' +
      d.scene +
      '　' +
      badge(d.level) +
      ' ' +
      badge(d.status) +
      '</h3>' +
      timeline(d) +
      base(d) +
      '<div class="evidence-card"><div class="evidence-head">触发证据 · 脱敏示意</div><div class="evidence-body">' +
      proof() +
      '</div></div>' +
      (d.status === states[1]
        ? '<div class="form-card"><label>处置措施<textarea required></textarea></label><label>复核结果<textarea required></textarea></label><aside role="alert"></aside></div>'
        : ''),
    closed(d) ? '' : btn(pending(d) ? '受理并转为处理中' : '提交为已闭环', advance, 'primary'),
  )
}
const popup = $('#pop'),
  previewModal = $('#export')
let stack = [],
  sheet,
  rank = 0
const start = () => root.slice(0, role + 1)
const within = (d, p) => p.every((v, i) => d.path[i] === v)
const period = () => Math.max(0, periods.indexOf(F.cycle))
const shared = () => ({ product: F.product || '', brand: F.brand || '', cycle: periods[period()] })
function url(i, f, p, t) {
  const q = new URLSearchParams({ scope: p.join('/') })
  if (t) q.set('tab', t)
  for (const [k, v] of Object.entries(f)) if (v) q.set(k, v)
  return '#/' + routes[i] + '?' + q
}
function go(i, f = {}, t = 0, p = path) {
  const h = url(i, f, p, t)
  if (location.hash === h) route()
  else location.hash = h
}
function move(p) {
  for (const f of Object.values(saved)) delete f.area
  go(view, { ...F, area: '' }, tab, p)
}
function route() {
  modal.close()
  previewModal.close()
  popup.hidePopover()
  const [r, q] = location.hash.slice(2).split('?')
  view = Math.max(0, routes.indexOf(r))
  const params = new URLSearchParams(q),
    p = params.get('scope')?.split('/')
  path =
    p && p.length <= 4 && start().every((v, i) => p[i] === v) && fleet.some((d) => within(d, p))
      ? p
      : start()
  tab = Math.min(
    view === 9 ? 3 : [2, 7, 11].includes(view) ? 1 : 0,
    Math.abs(parseInt(params.get('tab')) || 0),
  )
  page = 0
  F = saved[view] = Object.fromEntries(
    [...params].filter(
      ([k]) => Object.hasOwn(fields, k) || ['q', 'scene', 'quick', 'area', 'online'].includes(k),
    ),
  )
  render()
  $('h1').focus({ preventScroll: true })
  scrollTo(0, 0)
}
function change(k, v) {
  F[k] = v
  page = 0
  render()
}
function switchRole(i) {
  role = i
  saved = {}
  for (const k in savedTabs) delete savedTabs[k]
  go(view, {}, 0, start())
  toast('已切换至' + roles[i])
}
const showPop = (html) => {
  popup.innerHTML = html
  const source = document.activeElement
  popup.showPopover()
  popup.focus()
  popup.onbeforetoggle = (e) => {
    if (e.newState === 'closed' && popup.contains(document.activeElement))
      source.focus({ preventScroll: true })
  }
}
function layout() {
  const alerts = scope.filter((d) => d.cat >= 0 && pending(d)).sort(latest)
  $('header').innerHTML =
    btn(
      '<span class="brand-mark">' + icon(12) + '</span><span>' + document.title + '</span>',
      () => go(0, {}, 0, start()),
      'brand',
    ) +
    btn(
      '示例数据<span> · 预览版</span>',
      () =>
        showPop(
          '2026-12-13 模拟快照，企业、号牌与作业人员均已脱敏。所有影像为 SVG 占位图，不作为正式执法依据。',
        ),
      'sample-pill',
    ) +
    `<span class="topbar-meta">数据快照：2026-12-13</span><div class="topbar-right">${btn('权限范围：' + (role ? root[role] : '全省 9 市'), () => showPop('当前仅可查看' + root[role] + '及其下级。上级辖区已锁定，可切换演示账号重置范围。'), 'scope-chip')}
 <select class="role-select" aria-label="账号视角" onchange="switchRole(+this.value)">${many(roles, (x, i) => `<option value="${i}" ${role === i ? 'selected' : ''}>${x}</option>`)}</select>
 <button class="bell-btn" title="本辖区全部周期待处置预警" aria-label="待处置预警" ${act(() => showPop('<h3>待处置速览 · 全部周期（最新 5 条）</h3>' + stream(alerts) + btn('查看全部待处置 →', () => go(1, { status: states[0] }), 'text')))}>${icon(13)}<span class="bell-count">${alerts.length}</span></button></div>`
  $('nav').innerHTML = many(names, (t, i) => {
    const label = { 0: '态势与督办', 2: '专项安全预警', 6: '台账与运维', 10: '统计与报表' }[i],
      n = i === 1 ? alerts.length : i > 1 && i <= 5 ? count(alerts, (d) => d.cat === i - 2) : 0
    return (
      (label ? '<div class="nav-group-label">' + label + '</div>' : '') +
      `<a aria-label="${t}" ${view === i ? 'aria-current="page"' : ''} class="nav-item ${view === i ? 'active' : ''}" title="${t}" href="${esc(url(i, saved[i] || {}, path, savedTabs[i] || 0))}">${icon(i)}<span class="txt">${t}</span>${n ? '<span class="nav-count ' + (i === 1 ? 'danger' : 'warning') + '">' + n + '</span>' : ''}</a>`
    )
  })
  const parent = path.slice(0, -1)
  $('#crumb').innerHTML =
    icon(15) +
    path
      .map((t, i) =>
        i < role
          ? `<span class="crumb-locked" title="当前账号权限仅限本辖区及下级">${icon(14)}${t}</span>`
          : i < depth
            ? btn(t, () => move(path.slice(0, i + 1)), 'crumb-link')
            : depth === role
              ? '<strong>' + t + '</strong>'
              : `<select aria-label="同级切换" onchange="move([...path.slice(0,-1),this.value])">${many(unique(fleet.filter((d) => within(d, parent)).map((d) => d.path[i])), (v) => `<option ${v === t ? 'selected' : ''}>${v}</option>`)}</select>`,
      )
      .join(' › ') +
    '<div class="crumb-actions">' +
    (depth > role ? btn('‹ 返回上级', () => move(parent)) : '') +
    btn('重置起点', () => move(start())) +
    btn(
      view ? '导出 / 打印预览' : '导出当前辖区简报',
      () => preview(),
      view ? 'btn btn-sm' : 'primary',
    ) +
    '</div>'
}
const segment = (labels, index, fn) =>
  '<div class="segmented">' +
  many(labels, (x, i) => btn(x, () => fn(i), i === index ? 'active' : 'text')) +
  '</div>'
const tabs = (labels) =>
  segment(words(labels), tab, (i) => {
    tab = i
    page = 0
    if (view === 9 || view === 7) F = saved[view] = {}
    render()
  })
const panel = (title, body, extra = '') =>
  `<section class="panel"><div class="panel-head"><h2 class="panel-title">${title}</h2>${extra}</div>${body}</section>`
function select(k, label, options, required = false) {
  return `<label class="filter-control"><span class="lbl">${label}</span><select onchange="change('${k}',this.value)">${required ? '' : '<option value="">全部</option>'}${many(options, (x) => `<option ${F[k] === x ? 'selected' : ''}>${x}</option>`)}</select></label>`
}
function filters(keys) {
  const bar =
    many(words(keys), (k) =>
      k === 'q'
        ? `<input class="search-box" type="search" aria-label="搜索" placeholder="号牌 / 企业 / 编号" value="${esc(F.q || '')}" oninput="if(!event.isComposing)search(this)" oncompositionend="search(this)">`
        : k === 'cycle' && !view
          ? segment(periods, period(), (i) => change('cycle', periods[i]))
          : select(k, ...fields[k]),
    ) + btn('重置', () => reset())
  if (!view) return '<div class="filter-strip">' + bar + '</div>'
  return (
    '<div class="toolbar"><div class="toolbar-row">' +
    bar +
    btn('导出清单', () => preview(), 'primary') +
    (view === 7 ? btn('打印空点检模板', blank) : '') +
    '</div><div class="active-chips">' +
    many(
      Object.entries(F).filter(([k, v]) => v),
      ([k, v]) => btn(esc(v) + ' ×', () => change(k, ''), 'chip'),
    ) +
    '</div></div>'
  )
}
function search(el) {
  const pos = el.selectionStart
  change('q', el.value)
  const input = $('input')
  input.focus()
  input.setSelectionRange(pos, pos)
}
function match(d) {
  return Object.entries(F).every(([k, v]) => {
    if (!v || ['sort', 'rank'].includes(k)) return true
    if (k === 'cycle') return ![1, 2, 3, 4].includes(view) || d.cat < 0 || d.period <= period()
    if (k === 'q')
      return [
        typeof d === 'string' ? d : '',
        d.fence,
        d.list?.[0]?.fence,
        d.person,
        d.cert,
        d.id,
        d.plate,
        d.company,
        d.name,
        d.license,
        d.ticket,
        d.archive,
      ]
        .join(' ')
        .toLowerCase()
        .includes(v.trim().toLowerCase())
    if (k === 'quick')
      return !!{
        围栏目录: true,
        异常变动: d.cat === 0,
        今日: capture(d).startsWith('2026-12-13'),
        离座滑行: d.sub < 2,
        超期: !valid(d),
        已检: d.check !== checks[2],
        月度卷宗: files.slice(4).includes(d.file),
        违规: d.violation && d.cat === view - 2,
      }[v]
    return d[k] === v
  })
}
function shortcuts() {
  const terminal = () => go(9, view === 3 ? { online: '在线' } : { quick: '围栏目录' }, 3)
  return [
    [
      () => go(6, shared()),
      () => go(6, { ...shared(), run: runs[0] }),
      () => go(1, { ...shared(), status: states[0] }),
      () => go(11, shared()),
    ],
    [{}, ...states.map((status) => ({ status }))],
    [
      { quick: '今日' },
      { scene: '识别通过' },
      { quick: '异常变动' },
      () => go(2, { brand: F.brand, cycle: F.cycle, product: F.product }, 1),
    ],
    [terminal, {}, { quick: '离座滑行' }, { scene: scenes[1][2] }],
    [terminal, {}, { scene: scenes[2][2] }, { scene: scenes[2][1] }],
    [{ bind: '已绑定' }, { exam: exams[0] }, { exam: exams[1] }, { quick: '超期' }],
    [{}, { run: runs[0] }, { run: runs[2] }, { bind: '已绑定', exam: exams[0] }],
    [{}, { quick: '已检' }, {}, { check: checks[1] }],
    [{}, { file: files[0] }, { file: files[1] }, { quick: '月度卷宗' }],
    [],
    [
      {},
      ...risks
        .slice()
        .reverse()
        .map((risk) => ({ risk })),
    ],
  ][view]
}
function kpis(labels, values, notes = [], deltas = []) {
  return (
    '<div class="kpi-grid">' +
    many(words(labels), (t, i) => {
      const f = shortcuts()[i],
        active =
          typeof f !== 'function' &&
          Object.entries(f).every(([k, v]) => F[k] === v) &&
          (i || !Object.values(F).some(Boolean))
      return btn(
        `<div class="kpi-top"><span class="kpi-label">${t}</span><span class="kpi-icon ${['', 'success', 'warning', 'danger'][i]}">${icon([6, 7, 13, 1][i])}</span></div><div class="kpi-main"><span class="kpi-val ${i === 3 && !view ? 'danger' : ''}">${values[i].toLocaleString()}</span>${view ? '' : `<span class="kpi-unit">${i < 2 ? '台' : '次'}</span><span class="kpi-delta ${['', '', 'warn', 'danger'][i]}">${deltas[i]}</span>`}</div>${view ? '' : `<div class="kpi-foot">${notes[i]}<span class="kpi-cta">${['设备台账', '筛查在用', '去处置', '结构报表'][i]} →</span></div>`}`,
        typeof f === 'function'
          ? f
          : () =>
              go(
                view,
                {
                  ...([1, 2, 3, 4, 5, 6, 7].includes(view)
                    ? { cycle: F.cycle, brand: F.brand, product: F.product }
                    : {}),
                  ...f,
                },
                tab,
              ),
        'kpi-card ' + (active ? 'selected' : !view && i === 3 ? 'danger-accent' : ''),
      )
    }) +
    '</div>'
  )
}

const colors = words('#164E8E #2B79C2 #D97706 #C9362B #64748B')
const progress = (w, c = '') =>
  `<div class="progress-track"><div class="progress-fill ${c}" style="width:${w === '—' ? 0 : w}"></div></div>`
function stream(rows) {
  return (
    '<div class="alert-stream">' +
    (many(rows.slice(0, 5), (d) =>
      btn(
        `<span class="sev-bar ${['', 'warn', 'info'][levels.indexOf(d.level)]}"></span><div><div class="alert-row-title">${badge(d.level)}${d.scene} · ${d.plate}</div><div class="alert-row-meta">${d.area}　${d.company}　${d.time.slice(5, 16)}</div></div><span class="btn btn-sm btn-primary">处置</span>`,
        () => alertDetail(d),
        'alert-row',
      ),
    ) || '暂无待处置预警') +
    '</div>'
  )
}
const special = (i, violation = false) =>
  go([2, 3, 4, 5, 7][i], {
    ...shared(),
    ...(violation
      ? { quick: '违规' }
      : i === 0
        ? { quick: '异常变动' }
        : i === 3
          ? { exam: exams[3] }
          : i === 4
            ? { check: checks[1] }
            : {}),
  })
function donut(s) {
  let offset = 0
  const counts = types.map((_, i) => count(s.alerts, (d) => d.cat === i))
  const arcs = many(counts, (n, i) => {
    const size = (n * 100) / (s.a || 1),
      start = offset
    offset += size
    return n
      ? `<circle data-part="${i}" ${act(() => special(i))} cx="80" cy="80" r="64" pathLength="100" stroke="${colors[i]}" stroke-dasharray="${size} 100" stroke-dashoffset="${-start}"><title>${types[i]} ${n}</title></circle>`
      : ''
  })
  return `<div class="donut-layout"><div class="donut-wrap"><svg viewBox="0 0 160 160" width="172" fill="none" stroke-width="18"><g transform="rotate(-90 80 80)"><circle cx="80" cy="80" r="64" stroke="#eef2f7"/>${arcs}</g></svg><div class="donut-center"><strong>${s.a}</strong><span>预警总数</span></div></div><div class="legend-list">${many(types, (t, i) => `<button data-part="${i}" class="legend-item" ${act(() => special(i))}><i class="legend-dot" style="background:${colors[i]}"></i>${t}<div class="legend-bar"><span style="background:${colors[i]};width:${(100 * counts[i]) / (s.a || 1)}%"></span></div><strong class="legend-val">${counts[i]}</strong></button>`)}</div></div>`
}
function overview() {
  const list = scope.filter(match),
    s = stats(list),
    town = depth === 3,
    rows = groups(list, depth + 1)
  const enter = (g) => (town ? profile(g) : move([...path, g.title]))
  const pendingRows = s.alerts.filter(pending).sort(latest)
  const cards = kpis(
    '在册叉车总数 当前在用设备 ' + periods[period()] + '累计预警 违规行为次数',
    [s.n, s.use, s.a, s.v],
    [
      '纳管企业 ' +
        s.companies +
        ' 家 · 绑定 ' +
        pct(
          count(list, (d) => d.bind === '已绑定'),
          s.n,
        ),
      progress(s.rate, 'success'),
      '闭环率 ' + s.done + ' · 处理中 ' + count(s.alerts, (d) => d.status === states[1]),
      '围栏 ' + pct(s.parts[2], s.v) + ' · 座椅 ' + pct(s.parts[1], s.v),
    ],
    [
      '上月 +' + count(list, (d) => d.added === '2026-11') + ' 台',
      '在用率 ' + s.rate,
      '未处理 ' + pendingRows.length,
      '超期占比 ' + pct(s.parts[3], s.v),
    ],
  )
  sheet = {
    labels: '区域或企业 纳管企业 在册 在用 预警 违规 年检合规率',
    rows,
    cells: (g) => [g.title, g.companies, g.n, g.use, g.a, g.v, g.pass],
    total: ['合计', s.companies, s.n, s.use, s.a, s.v, s.pass],
  }
  const regions =
    '<div class="region-grid ' +
    (town || depth === 2 ? 'cols-2' : '') +
    '">' +
    many(rows, (g) =>
      btn(
        `<div class="region-head"><span class="region-name">${g.title}</span>${badge(g.risk)}</div><div class="region-stats">${many(words('在册 违规 在用 预警'), (t, i) => `<div>${t}<strong class="${i === 1 ? 'danger' : ''}">${[g.n, g.v, g.use, g.a][i]}</strong></div>`)}</div><div class="progress-row">${progress(g.pass, g.ok / g.n < 0.85 ? 'warn' : '')}${g.pass}<span class="region-enter">${town ? '画像' : '下钻'} ›</span></div>`,
        () => enter(g),
        'region-card',
      ),
    ) +
    (depth === 1 && path[1] === '泉州市'
      ? btn(
          '金门县 · 数据预留',
          () => toast('金门县为行政区划数据预留项，暂不下钻'),
          'region-card reserved',
        )
      : '') +
    '</div>'
  const metric = (g) => [g.v, g.a, g.ok / g.n][rank],
    sorted = rows.slice().sort((a, b) => metric(b) - metric(a))
  const ranking = table(
    '排名 ' + (town ? '企业' : '辖区') + ' 在册 预警 违规 年检合规',
    sorted,
    (g) => {
      const n = sorted.indexOf(g) + 1
      return [
        `<span class="rank-num top${n}">${n}</span>`,
        link(g.title) + progress(pct(metric(g), metric(sorted[0]))),
        g.n,
        g.a,
        g.v,
        g.pass,
      ]
    },
    enter,
    null,
    'compact',
  )
  return (
    cards +
    (!rows.length
      ? empty()
      : '<div class="split-main">' +
        panel(
          ['全省 9 市', '区县', '镇街', '企业'][depth] + '安全态势分布',
          regions,
          '<span class="panel-sub">进度条为年检合规率</span>',
        ) +
        panel(
          town ? '企业监管排行' : '同级区域监管排行',
          ranking,
          segment(words('违规次数 预警数 年检合规'), rank, (i) => {
            rank = i
            render()
          }),
        ) +
        '</div><div class="split-analytics">' +
        panel('专项预警结构分布', donut(s)) +
        panel(
          '最新待处置动态',
          stream(pendingRows),
          btn('查看全部 →', () => go(1, { ...shared(), status: states[0] }), 'text'),
        ) +
        '</div>' +
        (depth ? panel('辖区重点关注企业', companyLinks(list)) : ''))
  )
}
function companyLinks(list) {
  return many(
    groups(list, 4)
      .sort((a, b) => b.v - a.v)
      .slice(0, view === 11 ? Infinity : 5),
    (g) =>
      btn(
        g.company + '　' + g.area + '　违规 ' + g.v + ' 次　' + badge(g.risk),
        () => profile(g),
        'ticket',
      ),
  )
}
function reportView() {
  const level = depth < 2 ? tab + 2 : depth + 1,
    list = scope.filter(match),
    s = stats(list),
    rows = groups(list, level)
  const labels =
    (level === 4 ? '企业名称' : '行政区划') +
    ' 纳管企业 在册设备 在用设备 年检合规率 预警总数 违规总次数 身份/无证 座椅感应 围栏越界 超期使用 处置闭环率'
  const cells = (g) => [
    level === 4 ? g.title : g.key,
    g.companies,
    g.n,
    g.use,
    g.pass,
    g.a,
    g.v,
    ...g.parts,
    g.done,
  ]
  const total = cells({ ...s, title: '当前视角合计', key: '当前视角合计' })
  sheet = { labels, rows, cells, total, parts: s.parts }
  const parts =
    '<div class="parts">' +
    many(s.parts, (n, i) =>
      n
        ? `<button data-part="${i}" title="${types[i]}" style="width:${(100 * n) / s.v}%;background:${colors[i]}" ${act(() => special(i, true))}></button>`
        : '',
    ) +
    '</div><div class="legend">' +
    many(
      s.parts,
      (n, i) =>
        `<button data-part="${i}" ${act(() => special(i, true))}><b aria-hidden="true" style="color:${colors[i]}">■</b> ${types[i]}　${n} 次 · ${pct(n, s.v)}</button>`,
    ) +
    '</div>'
  return (
    '<div class="toolbar-row">' +
    (depth < 2 ? tabs('按区/县汇总 按镇/街道明细') : '') +
    select('cycle', '统计周期', periods, true) +
    btn('导出报表', () => preview(), 'primary') +
    btn('打印视图', () => preview(true)) +
    btn('重置', () => reset()) +
    '</div>' +
    panel(path[depth] + '违规次数结构 · 共 ' + s.v + ' 次', parts) +
    panel(
      ['区县汇总', '镇街明细', '辖区企业违规明细'][level - 2],
      '<div class="report">' +
        table(labels, rows, cells, level === 4 ? profile : summary, [
          btn(
            '当前视角合计 · 按类别拆解',
            () => {
              $('.parts').scrollIntoView({ block: 'center' })
              $('.legend button')?.focus({ preventScroll: true })
              if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
                $('.parts').animate(
                  [{ outline: '4px solid #164e8e' }, { outline: '0 solid transparent' }],
                  1200,
                )
            },
            'text',
          ),
          ...total.slice(1),
        ]) +
        '</div>',
    )
  )
}

const personPreview = (d) =>
  '<h3>照片留存快速预览</h3>' +
  photo(d) +
  '<p>' +
  d.company +
  '</p>' +
  d.name +
  ' · 保留 180 天<p>' +
  btn(d.cat < 0 ? '核验留存' : '进入完整处置', () => alertDetail(d), 'primary') +
  btn('设备档案', () => device(d)) +
  btn('人员资质', () => device(d, 1)) +
  '</p>'
const info = (obj) =>
  '<div class="entity-grid">' +
  many(
    Object.entries(obj),
    ([k, v]) =>
      `<div class="entity-item"><span class="entity-label">${k}</span><div class="entity-value">${v}</div></div>`,
  ) +
  '</div>'
function base(d) {
  const jump = (t, fn) => btn(t + ' ↗', fn, 'entity-link')
  const filesForDevice = archiveRows([d])
  return info({
    行政区划: d.area,
    所属企业: jump(d.company, () =>
      profile(
        groups(
          scope.filter((x) => x.company === d.company),
          4,
        )[0],
      ),
    ),
    关联设备: jump(d.id + ' · ' + d.plate, () => device(d)),
    产品品牌: d.product + ' · ' + d.brand,
    作业人员: jump(d.name, () => device(d, 1)),
    关联记录: jump('查看历史点检', () => checkDetail(d)) + jump('终端状态', () => terminalDetail(d)),
    关联工单: d.cat >= 0 ? jump(d.ticket, () => alertDetail(d)) : '无预警',
    关联归档: many(filesForDevice, (r) => jump(r.file, () => archiveDetail(r))),
  })
}
function terminalDetail(d) {
  drawer(
    '终端与围栏配置 · ' + d.id,
    base(d) +
      info({ 终端状态: d.online, 围栏: d.fence }) +
      mapSVG(d, d.cat === 2) +
      btn('查看越界记录', () => go(4, { q: d.company })),
  )
}
function archiveDetail(r) {
  const d = r.source
  drawer(
    '电子归档卷宗 · ' + r.archive,
    info({ 归档编号: r.archive, 档案类型: r.file, 归档时间: r.date, 完整性校验: '已签封（示例）' }) +
      base(d) +
      [
        () => timeline(d),
        () => photo(d),
        () => mapSVG(d),
        () => info({ 场景: d.scene, 持续: d.seconds + ' 秒', 感应: sensor(d) }),
        () => registration(d),
        () => checkBody(d),
      ][files.indexOf(r.file)](),
    btn('导出卷宗预览', () => archivePreview(r), 'primary'),
  )
}
function drawer(title, body, foot = '') {
  popup.hidePopover()
  if (!modal.open) stack = []
  if (stack.at(-1)?.title === title) stack.pop()
  else if (stack.length)
    stack.at(-1).draft = Array.from(modal.querySelectorAll('textarea'), (el) => el.value)
  stack.push({ title, body, foot })
  if (stack.length > 5) stack.shift()
  paintDrawer()
}
function paintDrawer() {
  const { title, body, foot } = stack.at(-1)
  const close = () => modal.close()
  modal.innerHTML = `<div class="drawer-head"><div class="drawer-stack">${
    stack.length > 1
      ? btn(
          '‹ 返回上一层',
          () => {
            stack.pop()
            paintDrawer()
          },
          'text',
        ) +
        stack
          .slice(0, -1)
          .map((x) => x.title)
          .join(' › ')
      : '示例数据 · 已脱敏'
  }</div><div class="drawer-title-row"><h2 id="detail-title" tabindex="-1">${title}</h2>${btn('×', close)}</div></div><div class="drawer-body">${body}</div><div class="drawer-foot">${btn('关闭', close)}${foot}</div>`
  syncControls(modal)
  modal.querySelectorAll('textarea').forEach((el, i) => (el.value = stack.at(-1).draft?.[i] || ''))
  if (!modal.open) modal.showModal()
  else $('#detail-title').focus({ preventScroll: true })
}
for (const dialog of [modal, previewModal])
  dialog.onclick = (e) => {
    const r = dialog.getBoundingClientRect()
    if (
      e.target === dialog &&
      (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    )
      dialog.close()
  }
const archivePreview = (d) =>
  preview(false, {
    title: '电子卷宗摘要',
    labels: '编号 类型 日期 企业 设备 签封',
    rows: [d],
    cells: (r) => [r.archive, r.file, r.date, r.company, r.id, '完整'],
  })
const blank = () =>
  preview(true, {
    template: true,
    title: '日常点检空白模板',
    labels: '序号 检查部位 标准 结果 备注',
    rows: standards,
    cells: (t, i) => [i + 1, t, criteria[i], '', ''],
  })
function preview(printMode = false, data = sheet) {
  const title = data.title || names[view],
    labels = words(data.labels),
    selected = labels.map((k) => k !== '操作')
  const plain = (x) => {
    const el = document.createElement('div')
    el.innerHTML = String(x).replaceAll('<br>', ' ')
    return el.textContent
  }
  const rows = data.rows.slice(0, data.template ? 12 : 10).map((d, i) => data.cells(d, i).map(plain))
  if (data.total) rows.push(data.total)
  const meta =
    path.join(' › ') +
    ' · ' +
    (view === 0 || view === 11 || F.cycle ? periods[period()] : '截至 2026-12-13') +
    (F.brand ? ' · ' + esc(F.brand) : '') +
    (F.product ? ' · ' + esc(F.product) : '') +
    ' · 共 ' +
    data.rows.length +
    ' 条 · 已脱敏'
  const paint = () => {
    const matrix = [labels, ...rows].map((row) => row.filter((_, i) => selected[i]))
    const summary = [
      title + '（示例数据，不作为执法依据）',
      meta,
      ...matrix.map((row) => row.join('，')),
    ].join('\n')
    const result = () => {
      $('#result').hidden = false
      $('#result').value = summary
      $('#result').select()
    }
    const copy = async () => {
      result()
      try {
        await navigator.clipboard.writeText(summary)
      } catch {
        document.execCommand('copy')
      }
    }
    const restore = rememberControl(previewModal)
    const scroll = $('.preview-sheet-wrap')?.scrollTop || 0
    previewModal.innerHTML = `<div class="drawer-head"><div class="drawer-title-row"><h2 id="export-title">导出 / 打印预览</h2>${btn('×', () => previewModal.close())}</div>${segment(
      ['导出数据预览（CSV 结构）', '打印版式预览（A4 横向）'],
      +printMode,
      (i) => {
        printMode = !!i
        paint()
      },
    )}</div>
 <div class="preview-sheet-wrap"><div class="notice">示例数据预览，不作为正式执法依据。仅生成演示摘要，不写入真实业务文件。${view === 2 ? '仅包含元数据索引，不含真实人脸图像。' : ''}</div>
 ${
   printMode
     ? ''
     : '<div role="group" aria-label="导出字段" class="choices">' +
       many(labels, (l, i) =>
         l === '操作'
           ? ''
           : `<label><input type="checkbox" ${selected[i] ? 'checked' : ''} ${selected[i] && selected.filter(Boolean).length === 1 ? 'disabled' : ''} onchange="actions[${
               actions.push(() => {
                 selected[i] = !selected[i]
                 paint()
               }) - 1
             }]()">${l}</label>`,
       ) +
       '</div>'
 }
 <div class="${printMode ? 'a4-sheet' : 'csv'}"><div class="a4-header"><h3>${path[depth]} · ${title}（示例数据）</h3><div class="a4-meta">${meta}${data.rows.length > 10 && !data.template ? ' · 展示前 10 条' : ''}</div></div>
 ${printMode && data.parts ? '<p>违规结构　' + many(data.parts, (n, i) => types[i] + ' ' + n + ' 次　') + '</p>' : ''}
 <table class="data-table ${data.total ? 'with-total' : ''}">${many(matrix, (row, i) => '<tr>' + many(row, (x) => (i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>')) + '</tr>')}</table>
 <p>签核备注 ____________________</p>示例数据 · 仅供演示，不作为正式执法依据</div><textarea id="result" aria-label="模拟导出摘要" hidden readonly></textarea></div>
 <div class="drawer-foot">${btn('关闭预览', () => previewModal.close())}${btn('复制摘要文本', copy)}${printMode ? btn('调用浏览器打印', () => window.print(), 'primary') : btn('确认模拟导出', result, 'primary')}</div>`
    syncControls(previewModal)
    if (previewModal.open) {
      $('.preview-sheet-wrap').scrollTop = scroll
      restore()
    }
  }
  paint()
  if (!previewModal.open) previewModal.showModal()
}
// DOM replacement must not send keyboard users back to the top of the document.
function rememberControl(container) {
  const active = document.activeElement
  if (!container.contains(active)) return () => {}
  const selector = 'select,button,input,a,tbody tr[tabindex]'
  const controls = () => Array.from(container.querySelectorAll(selector))
  const index = controls().indexOf(active)
  return () => {
    if (index < 0) return
    const target = controls()[index]
    if (target && !target.disabled && target.tagName === active.tagName)
      target.focus({ preventScroll: true })
    else container.querySelector('.segmented .active, h1')?.focus({ preventScroll: true })
  }
}
function syncControls(container) {
  container
    .querySelectorAll('.segmented button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.classList.contains('active'))))
  container.querySelectorAll('table').forEach((table) => {
    const sample = table.tBodies[0]?.rows[0]
    table.querySelectorAll('th').forEach((th, i) => {
      th.scope = 'col'
      if (
        sample?.cells[i]?.classList.contains('num') ||
        /^\d+([.,]\d+)*%?$/.test(table.rows[1]?.cells[i]?.textContent.trim())
      ) {
        Array.from(table.rows).forEach((row) => row.cells[i]?.classList.add('num'))
      }
    })
  })
}
function render() {
  const restore = rememberControl($('main'))
  savedTabs[view] = tab
  actions = []
  depth = path.length - 1
  scope = fleet.filter((d) => within(d, path))
  fields.area = ['行政区划', unique(scope.map((d) => d.area))]
  const h = url(view, F, path, tab)
  if (location.hash !== h) history.replaceState(null, '', h)
  layout()
  const body = [
    overview,
    alarms,
    alarms,
    alarms,
    alarms,
    ledger,
    ledger,
    checklist,
    archives,
    master,
    enterprises,
    reportView,
  ][view]()
  const title = view ? names[view] : depth ? path[depth] + ' · 监管总览' : '全省场车安全监管总览'
  const note =
    view === 1
      ? (F.cycle ? periods[period()] : '全部周期') + ' · '
      : view
        ? ''
        : (depth === 0
            ? '覆盖福建省 9 个地级市'
            : path[2] === '鼓楼区' && depth === 2
              ? '辖 9 街道 1 镇'
              : path.slice(1).join(' › ')) +
          ' · 年检合规率 ' +
          stats(scope.filter(match)).pass +
          ' · '
  $('article').innerHTML =
    `<div class="page-head"><div class="page-title-group"><h1 tabindex="-1">${title}</h1><p class="page-subtitle">${note}示例数据快照 2026-12-13 · 已脱敏处理</p></div>${view ? '' : filters('product brand cycle')}</div>` +
    body
  document.querySelectorAll('tr[onclick],circle[onclick]').forEach((el) => {
    el.setAttribute('tabindex', '0')
    el.onkeydown = (e) => {
      if (e.target === el && ['Enter', ' '].includes(e.key)) {
        e.preventDefault()
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      }
    }
  })
  syncControls($('main'))
  $('.brand').setAttribute('aria-label', document.title + '，返回账号起点')
  $('.pages .primary')?.setAttribute('aria-current', 'page')
  document
    .querySelectorAll('.kpi-card.selected')
    .forEach((el) => el.setAttribute('aria-pressed', 'true'))
  document.querySelectorAll('circle[data-part]').forEach((el) => {
    el.setAttribute('role', 'button')
    el.setAttribute('aria-label', el.textContent)
  })
  restore()
  if (view === 2 && !tab)
    document.querySelectorAll('article tbody tr').forEach((el, i) => {
      el.classList.toggle('active-row', !i)
      el.addEventListener('click', () => {
        document.querySelector('.active-row')?.classList.remove('active-row')
        el.classList.add('active-row')
      })
      el.ondblclick = () => el.querySelector('button').click()
    })
  document.querySelectorAll('[data-part]').forEach((el) => {
    const highlight = (on) =>
      document
        .querySelectorAll('[data-part]')
        .forEach((x) => x.classList.toggle('highlight-part', on && x.dataset.part === el.dataset.part))
    el.onfocus = el.onmouseenter = () => highlight(true)
    el.onblur = el.onmouseleave = () => highlight(false)
  })
}
window.onhashchange = route
route()
