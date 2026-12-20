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
    '教学工作区',
    ['education', '课堂体验', RiPlayCircleLine],
    ['courses', '教学工作台', RiGraduationCapLine],
    ['live', '直播教室', RiVideoLine],
    ['learn', '录播与作业', RiPlayCircleLine],
    ['notes', '课堂笔记', RiBookOpenLine],
    ['growth', '学习记录', RiBarChartLine],
  ],
  [
    '教学管理',
    ['care', '学情跟进', RiCheckDoubleLine],
    ['review', '作业批改', RiFileList3Line],
    ['people', '学员管理', RiGroupLine],
    ['clips', '课堂创作室', RiSlideshow3Line],
    ['pilot', '试点方案', RiListCheck3],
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
const inlineCSS = css.replaceAll(':root', ':host');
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
            placeholder="输入课程、库存、工单…"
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
  const education = ['教学工作区', '教学管理', '招生与教务'].includes(page.title);
  const sections = groups.filter(([name]) =>
    education
      ? ['教学工作区', '教学管理', ...(page.title === '招生与教务' ? ['招生与教务'] : [])].includes(
          name,
        )
      : ['企业运营', '电商分析'].includes(name),
  );
  useEffect(() => {
    function onResize() {
      resize(narrow.matches);
      show(false);
    }
    function key(e) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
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
            <a className="flex items-center gap-3" href="#home">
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
                搜索项目<kbd className="ms-auto text-caption-1-medium">⌘ K</kbd>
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
                    href={'#' + key}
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
        {!mobile && <span className="text-body-medium text-text-secondary">{page.title}　/</span>}
        <span className="text-body-medium text-text-primary">{page.label}</span>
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
        <a className={tool} href="#home" aria-label="案例中心" title="案例中心">
          <RiLayoutGridLine size={19} />
        </a>
      </div>
      {search && <Search projects={projects} close={() => find(false)} />}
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
  if (route === 'education') return () => {};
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
