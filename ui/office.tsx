import qrcode from 'qrcode-generator';
export function trialCode(url: string) {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  return qr;
}
import { createRoot } from 'react-dom/client';
import { useState, useRef, useEffect } from 'react';
import { Counter } from '@/components/base/badges/counter';
import { StatusDot } from '@/components/base/badges/status-dot';
import { Chip } from '@/components/base/badges/chip';
import { NavItem, PlainStatCard } from './dashboard';
import css from './compiled.css';
import {
  RiBookOpenLine,
  RiLayoutGridLine,
  RiUserStarLine,
  RiGraduationCapLine,
  RiFileList3Line,
  RiSidebarFoldLine,
  RiSidebarUnfoldLine,
  RiRobot2Line,
  RiCustomerServiceLine,
  RiBox3Line,
  RiArrowGoBackLine,
  RiSlideshow3Line,
  RiListCheck3,
  RiMenuLine,
  RiFullscreenLine,
  RiSearchLine,
  RiPlayCircleLine,
  RiGroupLine,
  RiTimeLine,
  RiCalendarLine,
  RiBankLine,
  RiBarChartLine,
  RiShoppingBagLine,
  RiMegaphoneLine,
  RiErrorWarningLine,
  RiCloseLine,
  RiVideoLine,
  RiCheckDoubleLine,
  RiDashboardLine,
} from '@remixicon/react';
const groups = [
  [
    '平台端',
    ['platform', '教务总览', RiDashboardLine],
    ['people', '学员与会员', RiGroupLine],
    ['geo', 'GEO 招生', RiMegaphoneLine],
    ['pilot', '试点方案', RiListCheck3],
  ],
  [
    '教师端',
    ['teacher', '授课工作台', RiGraduationCapLine],
    ['live', '直播教室', RiVideoLine],
    ['editorNotes', '讲义与发放', RiBookOpenLine],
    ['review', '作业批改', RiFileList3Line],
    ['care', '学情跟进', RiCheckDoubleLine],
    ['clips', '课堂创作室', RiSlideshow3Line],
  ],
  [
    '学生端',
    ['student', '我的课堂', RiGraduationCapLine],
    ['learn', '录播与作业', RiPlayCircleLine],
    ['notes', '课堂笔记', RiBookOpenLine],
    ['growth', '学习记录', RiBarChartLine],
  ],
  [
    '招生与教务',
    ['agent', '招生咨询助手', RiRobot2Line],
    ['enroll', '招生线索 CRM', RiUserStarLine],
    ['school', '班级教务系统', RiCalendarLine],
  ],
  [
    '企业运营',
    ['stock', '进销存与补货', RiBox3Line],
    ['finance', '合同与应收管理', RiBankLine],
    ['repair', '售后工单中心', RiCustomerServiceLine],
    ['schedule', '项目交付看板', RiListCheck3],
  ],
  [
    '电商分析',
    ['retail', '电商退款分析', RiShoppingBagLine],
    ['ads', '广告投放分析', RiMegaphoneLine],
  ],
] as const;
const lookup = groups.flatMap(([title, ...entries]) =>
  entries.map(([key, label, icon]) => ({ key, label, icon, title })),
);
const inlineCSS =
  css.replaceAll(':root', ':host') +
  `
aside[aria-label="工作区导航"]{border-color:#dce4f0;background:#fff}
aside nav a,aside a[aria-label]{border-radius:9px;min-height:40px}
aside nav a[aria-current="page"]{background:#eaf1ff;box-shadow:none;color:#1e53bd}
aside nav a[aria-current="page"] > span:first-child :is(svg,span){color:#184fbb;font-weight:600}
aside nav h2{letter-spacing:.04em;color:#61728b}
[data-topbar]{border-color:#dce4ef;color:#122844}
[data-topbar] a[aria-current="page"]{color:#1f51b5}
[data-topbar] a:focus-visible,aside a:focus-visible,button:focus-visible{outline:2px solid #2757bc;outline-offset:1px}
@media(max-height:730px){aside nav a,aside a[aria-label]{min-height:34px;padding-block:5px}aside>div:last-child{padding-block:6px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
function view(el: HTMLElement) {
  const host = el.shadowRoot || el.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = inlineCSS;
  const slot = document.createElement('div');
  host.replaceChildren(style, slot);
  return createRoot(slot);
}
function Search({ close, projects }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, set] = useState('');
  const items = projects.filter((d) => d.text.toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    d.querySelector('input').focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label="快速搜索"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className="m-auto w-[min(92vw,550px)] rounded-2xl bg-background-primary-default text-text-primary shadow-xl backdrop:bg-black/35"
    >
      <div className="p-3">
        <div className="flex items-center gap-3 border-b border-border-table p-2 pb-3">
          <RiSearchLine size={20} />
          <input
            className="min-w-0 grow text-body-medium outline-none"
            aria-label="搜索项目"
            placeholder="输入功能名称…"
            value={query}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing)
                ref.current.querySelector('a')?.click();
            }}
          />
          <button onClick={close} aria-label="关闭搜索">
            <RiCloseLine size={20} />
          </button>
        </div>
        <div className="mt-2 max-h-[55vh] overflow-auto">
          {items.map((d) => (
            <a
              key={d.link}
              href={d.link}
              onClick={close}
              target={d.link.startsWith('https:') ? '_blank' : undefined}
              rel="noopener"
              className="flex items-center justify-between rounded-lg p-3 text-body-medium hover:bg-background-secondary-hover"
            >
              {d.label}
              <span className="text-caption-1-medium text-text-secondary">{d.group}</span>
            </a>
          ))}
          {!items.length && <p className="p-6">没有相关场景，试试「录播」。</p>}
        </div>
      </div>
    </dialog>
  );
}
const narrow = matchMedia('(max-width: 1050px)');
let folded = false;
const tool =
  'flex size-9 items-center justify-center rounded-lg text-foreground-icon-secondary hover:bg-background-secondary-hover';
function Shell({ page, projects, counts }) {
  const [mobile, resize] = useState(narrow.matches),
    [slim, collapse] = useState(folded),
    [open, show] = useState(false),
    [search, find] = useState(false);
  const mini = !mobile && slim;
  const desks = [
    ['platform', '平台端'],
    ['teacher', '教师端'],
    ['student', '学生端'],
  ];
  const education = desks.some(([, name]) => page.title === name);
  const sections = groups.filter(([name]) =>
    education || page.title === '招生与教务'
      ? name === page.title
      : ['企业运营', '电商分析'].includes(name),
  );
  const k = Number(location.hash.split('/')[1]);
  const course = [0, 1, 2].includes(k) ? k : 0;
  const to = (key: string) =>
    key === 'editorNotes'
      ? '#notes/' + course + '/teacher'
      : key === 'pilot' &&
          ['live', 'geo', 'review', 'learn', 'editorNotes', 'notes', 'care', 'clips'].includes(
            page.key,
          )
        ? '#pilot/' +
          {
            live: 'live',
            geo: 'geo',
            review: 'work',
            learn: 'work',
            editorNotes: 'notes',
            notes: 'notes',
            care: 'drill',
            clips: 'geo',
          }[page.key]
        : [
              'platform',
              'teacher',
              'student',
              'live',
              'care',
              'learn',
              'notes',
              'growth',
              'clips',
            ].includes(key)
          ? '#' + key + '/' + course
          : '#' + key;
  const localChoices = education
    ? sections.flatMap(([name, ...rows]) =>
        rows.map(([key, label]) => ({ text: name + label, link: to(key), label, group: name })),
      )
    : projects;
  if (education) {
    const known = new Set(localChoices.map((x) => x.link.split('/')[0]));
    for (const x of projects)
      if (x.group === '向唯课堂' && !known.has(x.link.split('/')[0])) localChoices.push(x);
  }
  useEffect(() => {
    function onResize() {
      resize(narrow.matches);
      show(false);
    }
    function key(e) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.body.classList.contains('trialPreview') &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        find(true);
      }
      if (e.key === 'Escape' && !search) show(false);
    }
    narrow.addEventListener('change', onResize);
    window.addEventListener('keydown', key);
    return () => {
      narrow.removeEventListener('change', onResize);
      window.removeEventListener('keydown', key);
    };
  }, [search]);
  const width = mobile ? '0px' : mini ? '74px' : '244px';
  useEffect(() => {
    document.body.style.setProperty('--rail', width);
  }, [width]);
  const Toggle = mobile ? RiMenuLine : mini ? RiSidebarUnfoldLine : RiSidebarFoldLine;
  return (
    <>
      {mobile && open && (
        <button
          aria-label="关闭导航"
          onClick={() => show(false)}
          className="fixed inset-0 z-30 bg-black/30"
        />
      )}
      {(!mobile || open) && (
        <aside
          aria-label="工作区导航"
          style={{ width: mobile ? 245 : width }}
          className="fixed inset-y-0 start-0 z-40 flex flex-col border-e border-border-table bg-background-primary-default px-3"
        >
          <div className="flex h-16 shrink-0 items-center gap-3 px-1.5">
            <a className="flex items-center gap-3" href={education ? '#education' : '#home'}>
              <img src="mark.svg" alt={mini ? '向唯科技' : ''} className="size-8" />
              {!mini && (
                <strong className="text-headline-semibold text-text-primary">
                  {education ? '向唯课堂' : '向唯科技'}
                </strong>
              )}
            </a>
            {mobile && (
              <button
                className={tool + ' ms-auto'}
                aria-label="收起导航"
                onClick={() => show(false)}
              >
                <RiCloseLine size={18} />
              </button>
            )}
          </div>
          <button
            onClick={() => find(true)}
            title="快速搜索"
            aria-label="快速搜索"
            className="mb-2 flex h-9 shrink-0 items-center gap-2 rounded-2lg bg-background-secondary-default px-3 text-body-medium text-text-secondary"
          >
            <RiSearchLine size={16} />
            {!mini && (
              <>
                {education ? '搜索课堂' : '搜索项目'}
                <kbd className="ms-auto text-caption-1-medium">⌘ K</kbd>
              </>
            )}
          </button>
          <nav className="grow overflow-y-auto py-1">
            {sections.map(([name, ...rows]) => (
              <section key={name} className="mt-3 grid gap-0.5 px-1">
                {!mini && (
                  <h2 className="mb-1 px-2 text-caption-1-medium text-text-tertiary">{name}</h2>
                )}
                {rows.map(([key, label, icon]) => (
                  <NavItem
                    key={key}
                    label={label}
                    href={to(key)}
                    isSelected={page.key === key}
                    collapsed={mini}
                    icon={icon}
                    badge={
                      key !== 'courses' && counts[key] > 0 ? (
                        <Counter color={page.key === key ? 'primary' : 'neutral'}>
                          {counts[key]}
                        </Counter>
                      ) : null
                    }
                  />
                ))}
              </section>
            ))}
          </nav>
          <div className="shrink-0 border-t border-border-table py-3 ps-1">
            {education && (
              <>
                <NavItem
                  label="体验课堂"
                  href="#experience"
                  icon={RiPlayCircleLine}
                  collapsed={mini}
                />
                <NavItem
                  label="三端总览"
                  href="#education"
                  icon={RiLayoutGridLine}
                  collapsed={mini}
                />
                {page.title !== '平台端' && (
                  <NavItem
                    label="试点方案"
                    href={to('pilot')}
                    icon={RiListCheck3}
                    collapsed={mini}
                  />
                )}
                <NavItem
                  label="系统架构"
                  href="#architecture"
                  icon={RiListCheck3}
                  collapsed={mini}
                />
              </>
            )}
            <NavItem
              label="返回案例中心"
              href="#projects"
              icon={RiArrowGoBackLine}
              collapsed={mini}
            />
          </div>
        </aside>
      )}
      <div
        data-topbar=""
        style={{ left: width }}
        className="fixed inset-x-0 top-0 z-20 flex h-16 items-center gap-3 border-b border-border-table bg-background-primary-default px-3 sm:px-6"
      >
        <button
          aria-label={mobile ? '打开导航' : mini ? '展开侧栏' : '收起侧栏'}
          onClick={() => (mobile ? show(true) : collapse((folded = !slim)))}
          className={tool}
        >
          <Toggle size={20} />
        </button>
        {education ? (
          mobile ? (
            <select
              aria-label="切换演示端"
              className="h-9 rounded-lg bg-background-secondary-default px-2 text-body-medium text-text-primary"
              value={page.title}
              onChange={(e) => {
                const target = to(desks.find(([, name]) => name === e.currentTarget.value)[0]);
                if (page.key === 'live' && document.getElementById('changeRole'))
                  window.open(target, '_blank', 'noopener');
                else location.hash = target;
              }}
            >
              {desks.map(([id, name]) => (
                <option key={id}>{name}</option>
              ))}
            </select>
          ) : (
            <div className="flex gap-1 rounded-2lg bg-background-secondary-default p-1">
              {desks.map(([key, name]) => (
                <a
                  key={key}
                  href={to(key)}
                  aria-current={name === page.title ? 'page' : undefined}
                  className={
                    'rounded-lg px-3 py-1.5 text-body-medium ' +
                    (name === page.title
                      ? 'bg-background-primary-default text-text-primary shadow-sm'
                      : 'text-text-secondary hover:bg-background-secondary-hover')
                  }
                >
                  {name}
                </a>
              ))}
            </div>
          )
        ) : (
          !mobile && <span className="text-body-medium text-text-secondary">{page.title}　/</span>
        )}
        <span className="truncate text-body-medium text-text-primary">{page.label}</span>
        <span className="ms-auto flex items-center gap-2 text-caption-1-medium text-text-secondary">
          {!mobile && (
            <>
              <StatusDot color="green" />
              {education ? '同浏览器演示' : '本机演示'}
            </>
          )}
        </span>
        {mobile && (
          <button aria-label="快速搜索" className={tool} onClick={() => find(true)}>
            <RiSearchLine size={18} />
          </button>
        )}
        {!mobile && (
          <Chip variant="caption" color="blue">
            向唯科技
          </Chip>
        )}
        <button
          aria-label="全屏演示"
          className={tool}
          onClick={() => document.getElementById('screen').click()}
        >
          <RiFullscreenLine size={19} />
        </button>
        <a
          className={tool}
          href={education ? '#education' : '#home'}
          aria-label={education ? '三端总览' : '案例中心'}
          title={education ? '三端总览' : '案例中心'}
        >
          <RiLayoutGridLine size={19} />
        </a>
      </div>
      {search && <Search projects={localChoices} close={() => find(false)} />}
    </>
  );
}
const roots = new WeakMap();
export function cards(el, items, edu = false) {
  let root = roots.get(el);
  if (!root) {
    root = view(el);
    roots.set(el, root);
  }
  const icons = edu
    ? [RiSlideshow3Line, RiGroupLine, RiTimeLine, RiCheckDoubleLine]
    : [RiDashboardLine, RiBarChartLine, RiErrorWarningLine];
  root.render(
    <div
      className={edu ? 'grid grid-cols-2 gap-3 lg:grid-cols-4' : 'grid grid-cols-3 gap-2 md:gap-4'}
    >
      {items.map(([label, value, delta], i) => (
        <PlainStatCard
          key={label}
          stat={{
            icon: icons[i],
            label,
            value: String(value),
            delta,
            deltaColor: i === 2 ? 'yellow' : 'blue',
          }}
        />
      ))}
    </div>,
  );
}
export function mount(route, projects, counts) {
  if (route === 'notes' && location.hash.endsWith('/teacher')) route = 'editorNotes';
  if (['tour', 'education', 'architecture', 'attendee'].includes(route)) return () => {};
  const page = lookup.find((p) => p.key === route);
  if (!page) {
    if (!document.body.classList.contains('portfolio')) return () => {};
    const searchHost = document.createElement('div');
    document.querySelector('header .head').append(searchHost);
    const shelf = view(searchHost);
    function Launcher() {
      const [active, set] = useState(false);
      useEffect(() => {
        const hotkey = (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            set(true);
          }
        };
        window.addEventListener('keydown', hotkey);
        return () => window.removeEventListener('keydown', hotkey);
      }, []);
      return (
        <>
          <button
            aria-label="搜索所有项目"
            title="搜索所有项目 (⌘ K)"
            onClick={() => set(true)}
            className="flex size-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <RiSearchLine size={17} />
          </button>
          {active && <Search projects={projects} close={() => set(false)} />}
        </>
      );
    }
    shelf.render(<Launcher />);
    return () => {
      shelf.unmount();
      searchHost.remove();
    };
  }
  const holder = document.createElement('div');
  holder.dataset.boardShell = '';
  document.body.prepend(holder);
  document.body.style.setProperty('--rail', narrow.matches ? '0px' : folded ? '74px' : '244px');
  document.body.classList.add('board-view');
  const root = view(holder);
  root.render(<Shell page={page} projects={projects} counts={counts} />);
  return () => {
    root.unmount();
    holder.remove();
    document.body.classList.remove('board-view');
    document.body.style.removeProperty('--rail');
  };
}
