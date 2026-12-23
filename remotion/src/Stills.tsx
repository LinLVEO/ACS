import React from 'react';
import {AbsoluteFill} from 'remotion';

type CSSProperties = React.CSSProperties;

const C = {
  bg: '#080D15',
  panel: '#0E1724',
  panel2: '#0A121D',
  border: 'rgba(151, 171, 195, 0.18)',
  text: '#EDF3FB',
  muted: '#91A2B8',
  dim: '#5F7188',
  cyan: '#67E8F9',
  amber: '#FBBF24',
  green: '#86EFAC',
  violet: '#C4B5FD',
  red: '#FDA4AF',
};

const sans = "'Segoe UI', 'Inter', Arial, sans-serif";
const mono = "'Cascadia Code', 'Consolas', 'IBM Plex Mono', monospace";

const bgStyle: CSSProperties = {
  background:
    'radial-gradient(circle at 78% 16%, rgba(34, 211, 238, 0.14), transparent 34%), radial-gradient(circle at 14% 86%, rgba(139, 92, 246, 0.12), transparent 36%), #080D15',
  color: C.text,
  fontFamily: sans,
  padding: '44px 56px 34px',
};

const Grid = () => (
  <AbsoluteFill
    style={{
      backgroundImage:
        'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
      backgroundSize: '48px 48px',
      opacity: 0.8,
      pointerEvents: 'none',
    }}
  />
);

const Brand = () => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        background: C.cyan,
        color: '#06232A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: 18,
        letterSpacing: -0.5,
        fontFamily: mono,
      }}
    >
      ACS
    </div>
    <div>
      <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 2.2, color: C.text}}>
        AIagent CODE WORKBENCH
      </div>
      <div style={{fontSize: 12, color: C.dim, marginTop: 3, fontFamily: mono}}>
        headless / agent-native / Windows x64
      </div>
    </div>
  </div>
);

const Page = ({n}: {n: string}) => (
  <div style={{fontFamily: mono, fontSize: 13, color: C.dim, letterSpacing: 1.5}}>
    ACS / {n}
  </div>
);

const Footer = () => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTop: `1px solid ${C.border}`,
      paddingTop: 16,
      marginTop: 22,
      color: C.dim,
      fontSize: 13,
      fontFamily: mono,
    }}
  >
    <span>REFERENCE PROTOTYPE · FLC NATIVE IDE · WINDOWS X64</span>
    <span>github.com/LinLVEO/ACS</span>
  </div>
);

const Shell = ({
  children,
  page,
}: {
  children: React.ReactNode;
  page: string;
}) => (
  <AbsoluteFill style={bgStyle}>
    <Grid />
    <div
      style={{
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
        <Brand />
        <Page n={page} />
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0}}>
        {children}
      </div>
      <Footer />
    </div>
  </AbsoluteFill>
);

const Tag = ({
  children,
  color = C.cyan,
}: {
  children: React.ReactNode;
  color?: string;
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '7px 11px',
      border: `1px solid ${color}44`,
      borderRadius: 6,
      color,
      backgroundColor: `${color}12`,
      fontFamily: mono,
      fontSize: 12,
      letterSpacing: 1,
      fontWeight: 700,
    }}
  >
    {children}
  </span>
);

const Panel = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: CSSProperties;
}) => (
  <div
    style={{
      background: 'linear-gradient(180deg, rgba(16, 25, 39, 0.95), rgba(10, 18, 29, 0.96))',
      border: `1px solid ${C.border}`,
      borderRadius: 16,
      boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Node = ({
  kind,
  id,
  body,
  color = C.cyan,
}: {
  kind: string;
  id: string;
  body: string;
  color?: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '62px 1fr',
      gap: 12,
      padding: '12px 14px',
      borderRadius: 10,
      border: `1px solid ${C.border}`,
      background: 'rgba(8, 13, 21, 0.72)',
      alignItems: 'center',
    }}
  >
    <div
      style={{
        color,
        fontFamily: mono,
        fontSize: 12,
        fontWeight: 700,
        border: `1px solid ${color}44`,
        borderRadius: 6,
        padding: '4px 0',
        textAlign: 'center',
        background: `${color}10`,
      }}
    >
      {kind}
    </div>
    <div>
      <div style={{fontFamily: mono, fontSize: 15, color: C.text}}>{id}</div>
      <div style={{fontFamily: mono, fontSize: 12, color: C.dim, marginTop: 3}}>{body}</div>
    </div>
  </div>
);

export const HeroStill = () => (
  <Shell page="00 / START">
    <div style={{display: 'flex', gap: 56, alignItems: 'center', flex: 1, paddingTop: 28}}>
      <div style={{width: 820}}>
        <div style={{fontFamily: mono, fontSize: 15, letterSpacing: 3, color: C.cyan, fontWeight: 700}}>
          AIagent CODE WORKBENCH
        </div>
        <div
          style={{
            fontSize: 86,
            lineHeight: 0.97,
            letterSpacing: -4.5,
            fontWeight: 760,
            marginTop: 22,
          }}
        >
          A code workbench
          <br />
          <span style={{color: C.cyan}}>built for agents.</span>
        </div>
        <p
          style={{
            fontSize: 24,
            lineHeight: 1.5,
            color: C.muted,
            maxWidth: 720,
            marginTop: 28,
            marginBottom: 26,
          }}
        >
          Not a human IDE with an agent button. A small execution core for editing,
          running tools, watching artifacts, and cleaning up.
        </p>
        <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
          <Tag>HEADLESS</Tag>
          <Tag color={C.amber}>TOOL-AS-PROCESS</Tag>
          <Tag color={C.violet}>RECURSIVE CLEANUP</Tag>
        </div>
      </div>
      <div style={{flex: 1}}>
        <Panel style={{padding: 22}}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: C.dim,
              fontFamily: mono,
              fontSize: 12,
              marginBottom: 18,
            }}
          >
            <span>workbench.graph</span>
            <span style={{color: C.green}}>● ready</span>
          </div>
          <div style={{display: 'grid', gap: 12}}>
            <Node kind="file" id="k010" body="classify.fl" />
            <div style={{color: C.dim, fontFamily: mono, fontSize: 12, paddingLeft: 30}}>↓ conti</div>
            <Node kind="edit" id="k011" body="draft / commit / discard" color={C.violet} />
            <div style={{color: C.dim, fontFamily: mono, fontSize: 12, paddingLeft: 30}}>
              ↓ @tool:flc:compile
            </div>
            <Node kind="run" id="k012" body="compile → execute → observe" color={C.amber} />
          </div>
          <div
            style={{
              marginTop: 22,
              paddingTop: 16,
              borderTop: `1px solid ${C.border}`,
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              fontFamily: mono,
              fontSize: 13,
              color: C.muted,
            }}
          >
            <span style={{color: C.cyan}}>@k exec</span>
            <span>--timeout 300</span>
            <span>command → exit 124</span>
          </div>
        </Panel>
      </div>
    </div>
  </Shell>
);

export const WorkflowStill = () => (
  <Shell page="01 / PROTOTYPE">
    <div style={{paddingTop: 34}}>
      <div style={{fontFamily: mono, fontSize: 14, letterSpacing: 2.5, color: C.amber, fontWeight: 700}}>
        01 / FIRST PROTOTYPE
      </div>
      <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 10}}>
        <div style={{fontSize: 54, fontWeight: 750, letterSpacing: -2.5}}>FLC Native IDE</div>
        <div style={{fontSize: 20, color: C.muted, maxWidth: 520, lineHeight: 1.4}}>
          A node graph over a real compiler, runtime, and debug loop.
        </div>
      </div>
    </div>
    <div style={{display: 'flex', gap: 24, flex: 1, marginTop: 24, minHeight: 0}}>
      <Panel style={{width: 560, padding: 22}}>
        <div style={{fontFamily: mono, fontSize: 12, color: C.dim, letterSpacing: 1.4, marginBottom: 16}}>
          NODE GRAPH / DEFAULT CHAIN
        </div>
        <div style={{display: 'grid', gap: 12}}>
          <Node kind="file" id="k010  classify.fl" body="source file" />
          <div style={{color: C.dim, fontFamily: mono, fontSize: 12, paddingLeft: 30}}>↓ l010 / conti</div>
          <Node kind="edit" id="k011  edit" body="draft → commit → discard" color={C.violet} />
          <div style={{color: C.dim, fontFamily: mono, fontSize: 12, paddingLeft: 30}}>
            ↓ l011 / @tool:flc:compile
          </div>
          <Node kind="run" id="k012  run" body="edit-run-out.exe" color={C.amber} />
        </div>
        <div style={{marginTop: 20, fontFamily: mono, fontSize: 13, lineHeight: 1.7, color: C.muted}}>
          <div>conti: @k010 &lt;→ @k011</div>
          <div>conti: @k011 ← @tool:flc:compile → @k012</div>
          <div>chain = l010, l011</div>
        </div>
      </Panel>
      <Panel style={{flex: 1, padding: 22, display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontFamily: mono, fontSize: 12, color: C.dim, letterSpacing: 1.4}}>
            BEHAVIOR / ACTUAL RUN
          </div>
          <Tag color={C.green}>EXIT_CODE 0</Tag>
        </div>
        <div style={{fontFamily: mono, fontSize: 18, lineHeight: 1.8, marginTop: 16, color: C.text}}>
          <div><span style={{color: C.cyan}}>@k010 behavior</span> classify "-5"</div>
          <div style={{color: C.muted, marginTop: 12}}>CALL 1 classify</div>
          <div style={{color: C.muted}}>  entry x=-5</div>
          <div style={{color: C.green}}>EXIT 1 classify</div>
          <div style={{color: C.green}}>  return=-1</div>
        </div>
        <div style={{marginTop: 'auto', display: 'flex', gap: 12, alignItems: 'center', paddingTop: 18}}>
          <div style={{flex: 1, padding: 14, borderRadius: 10, background: 'rgba(8,13,21,0.72)', border: `1px solid ${C.border}`}}>
            <div style={{fontFamily: mono, fontSize: 11, color: C.dim}}>COMPILE</div>
            <div style={{fontFamily: mono, fontSize: 18, color: C.text, marginTop: 4}}>exit 0</div>
          </div>
          <div style={{flex: 1, padding: 14, borderRadius: 10, background: 'rgba(8,13,21,0.72)', border: `1px solid ${C.border}`}}>
            <div style={{fontFamily: mono, fontSize: 11, color: C.dim}}>RUN</div>
            <div style={{fontFamily: mono, fontSize: 18, color: C.amber, marginTop: 4}}>exit 9</div>
          </div>
          <div style={{flex: 1, padding: 14, borderRadius: 10, background: 'rgba(8,13,21,0.72)', border: `1px solid ${C.border}`}}>
            <div style={{fontFamily: mono, fontSize: 11, color: C.dim}}>CALL LOG</div>
            <div style={{fontFamily: mono, fontSize: 16, color: C.cyan, marginTop: 4}}>endlog.json</div>
          </div>
        </div>
      </Panel>
    </div>
  </Shell>
);

const Stage = ({
  n,
  title,
  body,
  color = C.cyan,
}: {
  n: string;
  title: string;
  body: string;
  color?: string;
}) => (
  <div
    style={{
      flex: 1,
      padding: '18px 16px',
      borderRadius: 12,
      border: `1px solid ${C.border}`,
      background: 'rgba(8, 13, 21, 0.66)',
      minWidth: 0,
    }}
  >
    <div style={{fontFamily: mono, fontSize: 12, color, letterSpacing: 1.2}}>{n}</div>
    <div style={{fontSize: 20, fontWeight: 700, marginTop: 10}}>{title}</div>
    <div style={{fontSize: 15, color: C.muted, lineHeight: 1.45, marginTop: 8}}>{body}</div>
  </div>
);

export const LifecycleStill = () => (
  <Shell page="02 / TOOL LIFECYCLE">
    <div style={{paddingTop: 34}}>
      <div style={{fontFamily: mono, fontSize: 14, letterSpacing: 2.5, color: C.cyan, fontWeight: 700}}>
        02 / TOOL LIFECYCLE
      </div>
      <div style={{fontSize: 54, fontWeight: 750, letterSpacing: -2.5, marginTop: 10}}>
        The tool is opaque. The lifecycle is owned.
      </div>
      <div style={{fontSize: 21, color: C.muted, marginTop: 10}}>
        The scheduler owns process boundaries, workspace state, time, and cleanup. It does not parse compiler semantics.
      </div>
    </div>
    <div style={{display: 'flex', gap: 10, marginTop: 26}}>
      <Stage n="01 START" title="spawn" body="CreateProcessA · pid · command · cwd" />
      <Stage n="02 LIMIT" title="time" body="default 600000 ms · --unlimited" color={C.amber} />
      <Stage n="03 KILL" title="contain" body="taskkill /T /F · exit 124" color={C.red} />
      <Stage n="04 SCAN" title="observe" body="path · size · last_write_at" color={C.violet} />
      <Stage n="05 SETTLE" title="converge" body="behavior tree · post-order policies" color={C.green} />
      <Stage n="06 LOG" title="record" body="call · artifacts · fault source" />
    </div>
    <div style={{display: 'flex', gap: 24, flex: 1, marginTop: 24, minHeight: 0}}>
      <Panel style={{flex: 1, padding: 22}}>
        <div style={{fontFamily: mono, fontSize: 12, color: C.dim, letterSpacing: 1.4}}>TIMEOUT CONTRACT / SAMPLE</div>
        <div style={{fontFamily: mono, fontSize: 17, lineHeight: 1.85, marginTop: 16}}>
          <div><span style={{color: C.cyan}}>@k010 exec</span> --timeout 300 ...</div>
          <div><span style={{color: C.red}}>exit_code</span> : 124</div>
          <div><span style={{color: C.red}}>timed_out</span> : true</div>
          <div><span style={{color: C.green}}>artifact</span> : partial.txt</div>
          <div><span style={{color: C.amber}}>fault.type</span> : timeout</div>
          <div><span style={{color: C.muted}}>source</span> : tool / command / call / pid</div>
        </div>
      </Panel>
      <Panel style={{flex: 1, padding: 22}}>
        <div style={{fontFamily: mono, fontSize: 12, color: C.dim, letterSpacing: 1.4}}>BEHAVIOR TREE / AFTER</div>
        <div style={{fontFamily: mono, fontSize: 17, lineHeight: 1.85, marginTop: 16}}>
          <div><span style={{color: C.cyan}}>root</span>  process / root pid</div>
          <div>├─ <span style={{color: C.red}}>child-0</span>  process → kill</div>
          <div>├─ <span style={{color: C.amber}}>artifact-0</span>  file → keep</div>
          <div>└─ <span style={{color: C.green}}>artifact-1</span>  file → commit</div>
          <div style={{color: C.muted, fontSize: 14, marginTop: 10}}>
            children first, then current node
          </div>
        </div>
      </Panel>
    </div>
  </Shell>
);

const Column = ({
  title,
  accent,
  items,
}: {
  title: string;
  accent: string;
  items: string[];
}) => (
  <Panel style={{flex: 1, padding: 24}}>
    <div style={{fontFamily: mono, fontSize: 13, color: accent, letterSpacing: 1.4}}>{title}</div>
    <div style={{display: 'grid', gap: 12, marginTop: 20}}>
      {items.map((item) => (
        <div key={item} style={{fontSize: 21, lineHeight: 1.4, color: C.text}}>
          {item}
        </div>
      ))}
    </div>
  </Panel>
);

export const DesignStill = () => (
  <Shell page="03 / DESIGN STANCE">
    <div style={{paddingTop: 36}}>
      <div style={{fontFamily: mono, fontSize: 14, letterSpacing: 2.5, color: C.violet, fontWeight: 700}}>
        03 / DESIGN STANCE
      </div>
      <div style={{fontSize: 58, fontWeight: 750, letterSpacing: -2.6, lineHeight: 1.06, marginTop: 12, maxWidth: 1360}}>
        The model already knows the abstraction.
        <br />
        <span style={{color: C.violet}}>The system provides primitives.</span>
      </div>
    </div>
    <div style={{display: 'flex', gap: 18, marginTop: 28}}>
      <Column
        title="NODE LAYER"
        accent={C.cyan}
        items={['file · edit · run · repository', 'links and chains', 'the agent names the work']}
      />
      <Column
        title="EXECUTION KERNEL"
        accent={C.amber}
        items={['one workspace per call', 'process, timeout, process tree', 'scan artifacts, keep evidence']}
      />
      <Column
        title="TOOL CONTRACT"
        accent={C.green}
        items={['behavior.json', 'endlog.json', 'kill / delete / commit / keep']}
      />
    </div>
    <div
      style={{
        display: 'flex',
        gap: 18,
        marginTop: 20,
        padding: '16px 20px',
        borderRadius: 12,
        border: `1px solid ${C.border}`,
        background: 'rgba(8, 13, 21, 0.6)',
        alignItems: 'center',
      }}
    >
      <div style={{fontFamily: mono, fontSize: 13, color: C.dim, letterSpacing: 1.2}}>DELIBERATELY LEFT OUT</div>
      <div style={{fontSize: 18, color: C.muted}}>human GUI · resource quotas · compiler semantics in the scheduler</div>
    </div>
  </Shell>
);
