const divisions = {
  福州市: {
    鼓楼区: '东街街道 南街街道 温泉街道 鼓东街道 鼓西街道 安泰街道 华大街道 水部街道 五凤街道 洪山镇',
    台江区: '后洲街道',
    仓山区: '金山街道',
    马尾区: '罗星街道',
    晋安区: '岳峰镇',
    长乐区: '文武砂街道',
    福清市: '玉屏街道',
    闽侯县: '甘蔗街道',
    连江县: '凤城街道',
    罗源县: '凤山街道',
    闽清县: '梅城镇',
    永泰县: '樟城镇',
    平潭县: '海坛街道',
  },
  厦门市: {
    思明区: '厦港街道',
    海沧区: '嵩屿街道',
    湖里区: '禾山街道',
    集美区: '集美街道',
    同安区: '祥平街道',
    翔安区: '新店街道',
  },
  莆田市: {
    城厢区: '霞林街道',
    涵江区: '涵东街道',
    荔城区: '镇海街道',
    秀屿区: '笏石镇',
    仙游县: '鲤城街道',
  },
  三明市: {
    三元区: '列东街道',
    沙县区: '凤岗街道',
    永安市: '燕西街道',
    明溪县: '雪峰镇',
    清流县: '龙津镇',
    宁化县: '翠江镇',
    大田县: '均溪镇',
    尤溪县: '城关镇',
    将乐县: '古镛镇',
    泰宁县: '杉城镇',
    建宁县: '濉溪镇',
  },
  泉州市: {
    鲤城区: '海滨街道 江南街道',
    丰泽区: '丰泽街道 东海街道',
    洛江区: '万安街道',
    泉港区: '山腰街道',
    石狮市: '湖滨街道',
    晋江市: '罗山街道',
    南安市: '溪美街道',
    惠安县: '螺城镇',
    安溪县: '凤城镇',
    永春县: '桃城镇',
    德化县: '浔中镇',
    金门县: '',
  },
  漳州市: {
    芗城区: '东铺头街道',
    龙文区: '蓝田街道',
    龙海区: '石码街道',
    长泰区: '武安镇',
    云霄县: '云陵镇',
    漳浦县: '绥安镇',
    诏安县: '南诏镇',
    东山县: '西埔镇',
    南靖县: '山城镇',
    平和县: '小溪镇',
    华安县: '华丰镇',
  },
  南平市: {
    延平区: '紫云街道',
    建阳区: '潭城街道',
    邵武市: '昭阳街道',
    武夷山市: '崇安街道',
    建瓯市: '瓯宁街道',
    顺昌县: '双溪街道',
    浦城县: '南浦街道',
    光泽县: '杭川镇',
    松溪县: '松源街道',
    政和县: '熊山街道',
  },
  龙岩市: {
    新罗区: '东城街道',
    永定区: '凤城街道',
    漳平市: '菁城街道',
    长汀县: '汀州镇',
    上杭县: '临江镇',
    武平县: '平川镇',
    连城县: '莲峰镇',
  },
  宁德市: {
    蕉城区: '蕉北街道',
    福安市: '城北街道',
    福鼎市: '桐山街道',
    霞浦县: '松城街道',
    古田县: '城东街道',
    屏南县: '古峰镇',
    寿宁县: '鳌阳镇',
    周宁县: '狮城镇',
    柘荣县: '双城镇',
  },
}
const words = (s) => s.split(' '),
  pad = (n, k = 2) => String(n).padStart(k, '0')
const products = words('电动平衡重式叉车 内燃平衡重式叉车 前移式叉车 电动托盘搬运车')
const brands = words('示范品牌A 示范品牌B 示范品牌C 示范品牌D')
const states = words('未处理 处理中 已闭环'),
  risks = words('高风险 中风险 低风险'),
  levels = words('高危 中危 提示')
const runs = words('在用 待机 停用检修'),
  exams = words('有效 即将到期 已超期 超期违规使用'),
  checks = words('合格 发现异常 未按时点检')
const industries = words('物流仓储 制造业 港口园区 食品加工'),
  types = words('人员识别与变动 座椅感应 电子围栏 上牌年检超期 点检异常')
const scenes = [
  words('人脸/工牌核验失败 无证上岗预警 持证人员异常离岗 跨企业异常顶岗 证件临期/过期'),
  words('离座未熄火/未拉手刹 作业中离座滑行 座椅传感器持续短接异常 终端离线'),
  words('驶出允许作业区 闯入厂内禁行区 超出备案厂区边界'),
  [exams[3]],
  ['声光报警异常'],
]
const standards = words(
  '制动踏板 转向系统 门架液压 声光报警 座椅感应开关 身份识别终端 号牌清晰度 轮胎 货叉 后视镜 安全带 仪表',
)
const criteria = words(
  '回位正常 转向灵活 管路完好 声光同步 信号正常 读卡正常 字符清晰 胎面完整 无可见变形 镜面完整 锁扣有效 显示正常',
)
const failures = words(
  '回位迟滞 转向卡滞 液压渗漏 无声或不亮 信号缺失 无响应 字符模糊 胎面破损 可见变形 镜面破裂 无法锁紧 黑屏',
)
const files = words('预警处置单 人员核验留存 电子围栏取证 座椅感应日志 年检报告摘要 点检汇总')
const fleet = [],
  root = ['福建省', '福州市', '鼓楼区', '东街街道']
let seed = 123
function random(n) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
Object.entries(divisions).forEach(([city, counties], i) => {
  let n = 0
  Object.entries(counties).forEach(([county, town], j) => {
    if (!town) return
    const towns = words(town),
      total = towns.length > 1 ? towns.length * 3 : 4 + random(4)
    for (let e = 0; e < total; e++) {
      const industry = industries[(j + e) % 4],
        company = city.slice(0, -1) + county.slice(0, -1) + industry + '示例企业' + pad(e + 1)
      const path = ['福建省', city, county, towns[e % towns.length], company]
      const size = 6 + random(6)
      for (let k = 0; k < size; k++) {
        const code = 'ADBGCEFHK'[i],
          serial = pad(++n, 3),
          id = 'FL-' + code + serial
        const cat = k < 5 && random(10) < [8, 6, 5, 4, 9, 6, 4, 5, 7][i] ? k : -1
        const sub = cat < 0 ? 0 : random(scenes[cat].length)
        const period = cat === 3 || cat === 4 || random(5) < 4 ? 0 : 1 + random(2)
        const month = period === 0 ? '12' : period === 1 ? (random(2) ? '11' : '10') : '06'
        const time =
          '2026-' +
          month +
          '-' +
          pad(13 - random(period ? 12 : cat === 0 || cat === 4 ? 1 : 6)) +
          ' ' +
          pad(9 + random(7)) +
          ':' +
          pad(random(60)) +
          ':' +
          pad(random(60))
        const exam = cat === 3 ? 3 : k === 5 ? 1 : k === 6 && random(3) === 1 ? 2 : 0
        const due = ['2027-08-10', '2027-01-04', '2026-11-25', '2026-12-01'][exam]
        const person = words('FZ XM PT SM QZ ZZ NP LY ND')[i] + serial
        const d = {
          added: period === 0 && n % 7 === 0 ? '2026-11' : '2025-03',
          id,
          path,
          area: path.slice(1, 4).join(' / '),
          company,
          industry,
          plate: '闽' + code + '·厂内示' + serial,
          product: products[n % 4],
          brand: brands[Math.floor(n / 4) % 4],
          model: 'S-' + (10 + (n % 7)),
          weight: 1 + (n % 4) + ' t',
          person,
          name: '示例作业员-' + person + '（' + '陈林王张'[n % 4] + '*）',
          cert: '350' + (i + 1) + '**********' + serial + 'X',
          license: '车11闽' + code + '示2026' + pad(n, 4),
          bind: k === 7 ? '待补录' : '已绑定',
          due,
          last: Number(due.slice(0, 4)) - 1 + due.slice(4),
          exam: exams[exam],
          run: runs[exam === 3 ? 0 : exam === 2 ? 2 : random(10) < 8 ? 0 : 1 + random(2)],
          check: checks[cat === 4 ? 1 : k === 5 && random(2) ? 2 : 0],
          shift: n % 2 ? '早班前' : '中班前',
          fence: '示例厂区' + pad(e + 1) + '作业围栏',
          online: cat === 1 && sub === 3 ? '离线' : '在线',
          cat,
          sub,
          time,
          period,
          seconds: 12 + random(128),
          distance: 4 + random(60),
          scene: cat < 0 ? '识别通过' : scenes[cat][sub],
          type: types[cat],
          status: states[random(3)],
          level:
            levels[
              cat === 3 || (cat === 2 && sub === 2) || (cat === 1 && sub < 2) || (cat === 0 && sub === 1)
                ? 0
                : 1 + random(2)
            ],
          ticket: 'YJ26-' + code + serial,
        }
        d.violation = cat >= 0 && cat < 4 && d.level !== '提示'
        if (d.status === states[2])
          Object.assign(d, { measure: '已通知企业整改并留档', review: '复核通过' })
        fleet.push(d)
      }
    }
  })
})
