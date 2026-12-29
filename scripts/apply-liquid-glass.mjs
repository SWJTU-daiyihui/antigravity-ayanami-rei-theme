#!/usr/bin/env node
/**
 * Ayanami Rei Theme + Full-Window Apple Liquid Glass Installer & Patcher
 * Cross-platform (Windows / macOS / Linux), zero external dependencies.
 *
 * Usage:
 *   node scripts/apply-liquid-glass.mjs                  # Install plugin + #5 Window WebP + Liquid Glass patch
 *   node scripts/apply-liquid-glass.mjs --wallpaper 7    # Use #7 Dusk Wheat Meadow wallpaper
 *   node scripts/apply-liquid-glass.mjs --mp4            # Use 1080p 30fps MP4 instead of animated WebP
 *   node scripts/apply-liquid-glass.mjs --restore        # Restore original Obsidian Prism backups
 *   node scripts/apply-liquid-glass.mjs --dry-run        # Validate paths & patch targets without writing
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const isRestore = args.includes('--restore');
const isDryRun = args.includes('--dry-run');
const useMp4 = args.includes('--mp4');
const wpIdx = args.indexOf('--wallpaper');
const wpChoice = wpIdx >= 0 && args[wpIdx + 1] ? String(args[wpIdx + 1]).toLowerCase() : '5';

const HOME = os.homedir();
const GEMINI_CONFIG = path.join(HOME, '.gemini', 'config');
const PLUGINS_DIR = path.join(GEMINI_CONFIG, 'plugins');
const TARGET_PLUGIN_DIR = path.join(PLUGINS_DIR, 'ayanami-rei-theme');
const PRISM_DIR = path.join(PLUGINS_DIR, 'obsidian-prism');
const PRISM_WP_CFG = path.join(GEMINI_CONFIG, 'obsidian-prism-wallpaper.json');
// Must reside outside ~/.gemini due to Obsidian Prism's BLOCKED_DIR_SEGMENTS security policy
const USER_WALLPAPER_DIR = path.join(HOME, 'Pictures', 'Antigravity-Rei-Wallpapers');

const LIQUID_GLASS_BLOCK = `  const PG_ROOT = 'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-main-content-body],[data-testid="main-content-body"],[data-testid="sidebar-split"]>div:last-child:not(:first-child))';
  const PG_NOT = ':not([data-testid="conversation-view"]):not([data-testid="conversation-view"] *):not(.surface-composer-card):not(.surface-composer-card *):not(.agy-home):not(.agy-home *):not([data-testid="sidebar-split"]>div:first-child):not([data-testid="sidebar-split"]>div:first-child *):not([data-testid="conversation-list-sidebar"] *):not(#ag-prism-chat-sidebar):not(#ag-prism-chat-sidebar *):not([data-side-panel-body]):not([data-side-panel-body] *):not([data-testid="bottom-terminal-panel"]):not([data-testid="bottom-terminal-panel"] *):not([data-testid="side-question-panel"]):not([data-testid="side-question-panel"] *):not([role="dialog"]):not([role="dialog"] *):not(.agy-overlay):not(.agy-overlay *):not([role="menu"]):not([role="menu"] *):not([role="listbox"]):not([role="listbox"] *)';
  const PG_NO_WRAP = ':not(.agy-shell):not(.agy-inset-shell):not(.agy-sheet):not([data-main-content-body]):not([data-testid="main-content-body"]):not([data-testid="sidebar-split"]):not([data-testid="aux-pane-split"]):not([data-split-panes]):not([data-tiling-pane]):not([data-pane-id]):not([data-split-sized]):not([data-testid="overview-panel-host"]):not([data-testid="overview-panel-host-sibling"]):not(:has([data-main-content-body])):not(:has(.agy-sheet)):not(:has([data-testid="conversation-view"])):not(:has(.agy-home))';

  const WALLPAPER_CSS = [
    '@property --ag-prism-wp-opacity{syntax:"<number>";inherits:false;initial-value:0.72}',
    '@property --ag-prism-wp-blur{syntax:"<length>";inherits:false;initial-value:0px}',
    '@property --ag-prism-wp-filter{syntax:"*";inherits:false;initial-value:none}',
    '@property --ag-prism-wp-blur-pad{syntax:"<length>";inherits:false;initial-value:0px}',
    '@property --ag-prism-wp-dim{syntax:"<number>";inherits:false;initial-value:0.18}',
    '@property --ag-prism-wp-fit{syntax:"cover | contain";inherits:false;initial-value:cover}',
    '#ag-prism-wallpaper-root{position:fixed;top:0;left:0;right:0;bottom:0;width:100vw;height:100vh;z-index:-1;background:var(--body-background,var(--background,#0B0B0E));pointer-events:none;overflow:hidden;contain:strict;opacity:0;visibility:hidden;transition:opacity 180ms ease;}',
    'html[data-ag-prism-wallpaper="on"] #ag-prism-wallpaper-root{opacity:1;visibility:visible;}',
    'html[data-ag-prism-wallpaper="on"][data-ag-cs-motion="off"] #ag-prism-wallpaper-root{transition:none !important;}',
    '#ag-prism-wallpaper-root .ag-prism-wp-media{position:absolute;inset:calc(-1 * var(--ag-prism-wp-blur-pad,0px));width:calc(100% + 2 * var(--ag-prism-wp-blur-pad,0px));height:calc(100% + 2 * var(--ag-prism-wp-blur-pad,0px));object-fit:var(--ag-prism-wp-fit,cover);object-position:center center !important;opacity:var(--ag-prism-wp-opacity,0.72);filter:var(--ag-prism-wp-filter,none);transform:translateZ(0);pointer-events:none;user-select:none;display:block;}',
    '#ag-prism-wallpaper-root .ag-prism-wp-dim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#0B0B0E 0px,#0B0B0E 46px,rgba(11,11,14,0.62) 64px,rgba(8,10,14,var(--ag-prism-wp-dim,0.16)) 104px,rgba(8,10,14,var(--ag-prism-wp-dim,0.16)) 100%);}',
    'html[data-ag-cs-theme="light"] #ag-prism-wallpaper-root .ag-prism-wp-dim,html>body:is(.theme-light,.light-theme,.light) #ag-prism-wallpaper-root .ag-prism-wp-dim{background:rgba(246,248,252,var(--ag-prism-wp-dim,0.45));}',
    'html[data-ag-cs-theme="light"] #ag-prism-wallpaper-root .ag-prism-wp-dim::before,html>body:is(.theme-light,.light-theme,.light) #ag-prism-wallpaper-root .ag-prism-wp-dim::before{display:none;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:transparent !important;background-color:transparent !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-ag-cs-home-sheet="1"],[data-main-content-body],[data-testid="main-content-body"],[data-testid="sidebar-split"],[data-testid="aux-pane-split"],[data-split-panes],[data-tiling-pane],[data-testid="aux-pane-split"]>div:first-child,[data-split-panes]>div,[data-testid="pane-titlebar-toolbar"],[data-testid="title-menu-bar"],[data-testid="sidecar-iframe-slot"],iframe[data-testid="sidecar-iframe"],iframe[src^="plugin://"],[data-pane-id],[data-split-sized]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:transparent !important;background-color:transparent !important;background-image:none !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="toggle-aux-sidebar"],[data-testid="toggle-maximize-pane"],div:has(>[data-testid="toggle-aux-sidebar"]),div:has(>div>[data-testid="toggle-aux-sidebar"]),header:has([data-testid="toggle-aux-sidebar"]),[style*="titlebar-area"]){background:transparent !important;background-color:transparent !important;background-image:none !important;box-shadow:none !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .agy-sheet:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div.flex-1.min-h-0.flex.flex-col,html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .agy-sheet:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div.flex-1.min-h-0.flex.flex-col>div.flex-1.min-w-0.h-full{background:transparent !important;background-color:transparent !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(iframe[data-testid="sidecar-iframe"],iframe[src^="plugin://"]){color-scheme:dark !important;background:transparent !important;background-color:transparent !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(aside,[data-testid="sidebar-split"]>div:first-child,#ag-prism-chat-sidebar):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:rgba(12,18,30,0.22) !important;background-image:linear-gradient(155deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0.03) 34%,rgba(14,20,32,0.10) 68%,rgba(145,210,255,0.08) 100%) !important;backdrop-filter:blur(16px) saturate(190%) contrast(105%) brightness(1.05) !important;-webkit-backdrop-filter:blur(16px) saturate(190%) contrast(105%) brightness(1.05) !important;border-right:1px solid rgba(255,255,255,0.24) !important;box-shadow:inset -1.2px 0 0.8px rgba(255,255,255,0.36),inset 0 1px 0.6px rgba(255,255,255,0.22),10px 0 32px -10px rgba(0,0,0,0.45) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-side-panel-body],[data-testid="aux-pane-split"][data-ag-cs-aux-dual="1"]>div:last-child,[data-testid="side-question-panel"],.aux-drawer-popup):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:rgba(12,18,30,0.24) !important;background-image:linear-gradient(205deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0.03) 34%,rgba(14,20,32,0.12) 68%,rgba(145,210,255,0.08) 100%) !important;backdrop-filter:blur(16px) saturate(190%) contrast(105%) brightness(1.05) !important;-webkit-backdrop-filter:blur(16px) saturate(190%) contrast(105%) brightness(1.05) !important;border-left:1px solid rgba(255,255,255,0.24) !important;box-shadow:inset 1.2px 0 0.8px rgba(255,255,255,0.36),inset 0 1px 0.6px rgba(255,255,255,0.22),-10px 0 32px -10px rgba(0,0,0,0.45) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="bottom-terminal-panel"]:not([data-has-browser-hole="true"]){background-color:rgba(12,18,30,0.26) !important;background-image:linear-gradient(180deg,rgba(255,255,255,0.13) 0%,rgba(14,20,32,0.12) 45%,rgba(145,210,255,0.06) 100%) !important;backdrop-filter:blur(16px) saturate(190%) !important;-webkit-backdrop-filter:blur(16px) saturate(190%) !important;border-top:1px solid rgba(255,255,255,0.26) !important;box-shadow:inset 0 1.2px 0.8px rgba(255,255,255,0.36),0 -10px 30px -10px rgba(0,0,0,0.45) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.xterm,.xterm-viewport,.xterm-screen){background:transparent !important;background-color:transparent !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-ag-cs-overview-shell="1"],.animate-overview-panel)::before{background-color:rgba(12,18,30,0.22) !important;background-image:linear-gradient(160deg,rgba(255,255,255,0.14) 0%,rgba(14,20,32,0.12) 50%,rgba(145,208,255,0.07) 100%) !important;backdrop-filter:blur(16px) saturate(190%) !important;-webkit-backdrop-filter:blur(16px) saturate(190%) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.36) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(aside,[data-testid="sidebar-split"]>div:first-child,[data-testid="conversation-list-sidebar"],[data-testid="aux-pane-split"]>div:last-child,[data-side-panel-body],[data-side-panel-focus-scope="true"],[data-testid="artifact-view"],[data-testid="overview-panel-host"],[data-testid="overview-panel"],[data-testid="side-question-panel"],[data-testid="bottom-terminal-panel"],#ag-prism-chat-sidebar) :is(div,section,nav,header,main,aside,iframe,[data-testid="sidecar-iframe-slot"],[data-testid="conversation-list-sidebar"],[data-testid="project-header"],[data-side-panel-focus-scope="true"],[data-testid="artifact-view"],[data-testid="overview-panel"],[data-testid="pane-titlebar-toolbar"],.bg-sidebar,.bg-background):not([role="dialog"]):not([role="menu"]):not([role="listbox"]):not([role="option"]):not([role="menuitem"]):not([data-selected="true"]):not([aria-selected="true"]):not([aria-current]):not([data-testid="user-message-bubble"]):not(.surface-composer-card):not([data-testid="step-plan"]):not(button):not(input):not(pre):not(code):not(.ag-prism-wp-card){background-color:transparent !important;background-image:none !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.surface-composer-card,[data-testid="user-message-bubble"],.agy-user-bubble,[data-testid="step-plan"],[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],.agy-takeover-frame,.ag-cs-home-panel,.agy-home .surface-glass,[data-testid="home-greeting"]){background-color:rgba(14,21,34,0.32) !important;background-image:linear-gradient(136deg,rgba(255,255,255,0.21) 0%,rgba(255,255,255,0.055) 30%,rgba(255,255,255,0.01) 56%,rgba(150,212,255,0.11) 100%) !important;backdrop-filter:blur(20px) saturate(195%) contrast(106%) brightness(1.06) !important;-webkit-backdrop-filter:blur(20px) saturate(195%) contrast(106%) brightness(1.06) !important;border:1px solid rgba(255,255,255,0.18) !important;border-top-color:rgba(255,255,255,0.48) !important;border-left-color:rgba(255,255,255,0.30) !important;border-right-color:rgba(180,220,255,0.15) !important;border-bottom-color:rgba(150,210,255,0.24) !important;box-shadow:inset 0 1.5px 1px -0.2px rgba(255,255,255,0.52),inset 1.2px 0 1px -0.2px rgba(255,255,255,0.26),inset 0 -1.5px 2px -0.3px rgba(145,210,255,0.24),inset 0 0 22px rgba(255,255,255,0.055),0 14px 36px -8px rgba(0,0,0,0.46),0 3px 10px rgba(0,0,0,0.22) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .surface-composer-card{border-radius:22px !important;overflow:visible !important;text-shadow:0 1px 2px rgba(0,0,0,0.38);}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .surface-composer-card:focus-within{background-color:rgba(18,27,42,0.28) !important;border-top-color:rgba(255,255,255,0.64) !important;border-left-color:rgba(255,255,255,0.40) !important;box-shadow:inset 0 1.6px 1.2px -0.1px rgba(255,255,255,0.64),inset 1.2px 0 1px rgba(255,255,255,0.32),inset 0 -1.6px 2.4px rgba(140,208,255,0.32),inset 0 0 26px rgba(175,220,255,0.085),0 18px 44px -8px rgba(0,0,0,0.54),0 0 0 1px rgba(170,218,255,0.20) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="user-message-bubble"],.agy-user-bubble){border-radius:18px !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.surface-composer-card [data-testid="model-selector-trigger"],.agy-composer-footer>div:nth-child(1)>button[aria-haspopup="menu"],[data-testid="input-box-bottom-toolbar"] button,.agy-scroll-bottom,[data-testid="changed-files-card-review"]){background-color:rgba(255,255,255,0.075) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.24) 0%,rgba(255,255,255,0.04) 48%,rgba(155,215,255,0.12) 100%) !important;backdrop-filter:blur(12px) saturate(180%) !important;border:1px solid rgba(255,255,255,0.20) !important;border-top-color:rgba(255,255,255,0.44) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.44),inset 0 -1px 1px rgba(150,212,255,0.18),0 4px 14px -4px rgba(0,0,0,0.34) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="conversation-row-sidebar"],.agy-sidebar-row)[data-selected="true"]{background-color:rgba(255,255,255,0.09) !important;background-image:linear-gradient(132deg,rgba(255,255,255,0.24) 0%,rgba(255,255,255,0.045) 44%,rgba(145,208,255,0.13) 100%) !important;backdrop-filter:blur(12px) saturate(185%) !important;border:1px solid rgba(255,255,255,0.18) !important;border-top-color:rgba(255,255,255,0.42) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.44),inset 0 -1px 1px rgba(145,208,255,0.18),0 6px 16px -6px rgba(0,0,0,0.42) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="conversation-row-sidebar"],.agy-sidebar-row):hover:not([data-selected="true"]){background-color:rgba(255,255,255,0.055) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0.02) 60%) !important;box-shadow:inset 0 1px 0.5px rgba(255,255,255,0.24) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="conversation-view"] pre,[data-testid="artifact-view"] pre,[data-testid="changed-files-card-header"]+div>div){background-color:rgba(12,18,28,0.32) !important;background-image:linear-gradient(142deg,rgba(255,255,255,0.11) 0%,rgba(255,255,255,0.015) 42%,rgba(145,208,255,0.055) 100%) !important;backdrop-filter:blur(14px) saturate(175%) !important;border:1px solid rgba(255,255,255,0.15) !important;border-top-color:rgba(255,255,255,0.34) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.32),0 10px 26px -8px rgba(0,0,0,0.36) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-overlay:not([data-testid="model-selector-panel"]),[role="menu"]:not(.agy-overlay [role="menu"]),[role="listbox"]:not(.agy-overlay [role="listbox"]),.ag-cs-ctx-menu,.ag-cs-diff-ctx-menu,.ag-cs-ctx-toast,.surface-glass,.agy-popover,[data-hover-card-popup],[data-peek-surface],#context-card,[data-testid="agy-context-popup"],[data-testid="agy-subagent-popover"],[data-testid="agy-stats-popup"],[data-testid="context-menu-popup"],[data-testid="context-menu-submenu-popup"],[data-testid="permissions-menu"],.agy-fastpick,[data-testid="fastpick"],[data-testid="slash-command-menu"],.quick-input-widget,.agy-toast,.toast-root,#ag-prism-periodic-picker-root .ag-pp2d-shell,#ag-prism-periodic-picker-root .ag-pp-bento-card){background-color:rgba(14,22,36,0.26) !important;background-image:linear-gradient(138deg,rgba(255,255,255,0.24) 0%,rgba(255,255,255,0.055) 34%,rgba(255,255,255,0.01) 58%,rgba(145,212,255,0.13) 100%) !important;backdrop-filter:blur(20px) saturate(200%) contrast(106%) brightness(1.08) !important;-webkit-backdrop-filter:blur(20px) saturate(200%) contrast(106%) brightness(1.08) !important;border:1px solid rgba(255,255,255,0.22) !important;border-top-color:rgba(255,255,255,0.52) !important;border-left-color:rgba(255,255,255,0.34) !important;box-shadow:inset 0 1.5px 1px -0.2px rgba(255,255,255,0.54),inset 1.2px 0 1px -0.2px rgba(255,255,255,0.28),inset 0 -1.5px 2px -0.3px rgba(145,212,255,0.24),0 20px 48px -10px rgba(0,0,0,0.54) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) .agy-overlay :is([role="menu"],[role="listbox"]):not(.agy-overlay){background:transparent !important;border:0 !important;box-shadow:none !important;backdrop-filter:none !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="title-menu-bar-item"]:is(:hover,[data-popup-open],[aria-expanded="true"]),:is(.agy-overlay-item,[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[role="option"]):is(:hover,[data-highlighted])){background-color:rgba(255,255,255,0.11) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.22) 0%,rgba(255,255,255,0.04) 55%) !important;border-color:rgba(255,255,255,0.24) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.44) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) body :is([data-backdrop],[data-radix-dialog-overlay],[data-base-ui-portal]>div.fixed.inset-0:first-child:not([role="dialog"]),div.fixed.inset-0[aria-hidden="true"]:not(#ag-prism-wallpaper-root)){background:rgba(6,10,18,0.16) !important;background-color:rgba(6,10,18,0.16) !important;backdrop-filter:none !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-dialog,div[role="dialog"]:not(.agy-overlay):not(.ces-set),div[role="dialog"][data-ag-cs-settings-dlg="1"]){background-color:rgba(14,22,36,0.24) !important;background-image:linear-gradient(138deg,rgba(255,255,255,0.21) 0%,rgba(255,255,255,0.045) 32%,rgba(14,20,32,0.08) 62%,rgba(145,212,255,0.11) 100%) !important;backdrop-filter:blur(22px) saturate(195%) contrast(106%) brightness(1.06) !important;-webkit-backdrop-filter:blur(22px) saturate(195%) contrast(106%) brightness(1.06) !important;border:1px solid rgba(255,255,255,0.24) !important;border-top-color:rgba(255,255,255,0.52) !important;border-left-color:rgba(255,255,255,0.34) !important;box-shadow:inset 0 1.5px 1px rgba(255,255,255,0.52),inset 1.2px 0 1px rgba(255,255,255,0.26),inset 0 -1.5px 2px rgba(145,212,255,0.22),0 28px 64px -12px rgba(0,0,0,0.60) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) div[role="dialog"] :is(aside,nav,main,section,header,footer,.bg-background,.bg-sidebar,[class*="bg-background"],[class*="bg-sidebar"]):not(.agy-card):not([class*="bg-card"]){background-color:transparent !important;background-image:none !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) div[role="dialog"] :is([data-ag-cs-settings-nav="1"],aside,nav){background:linear-gradient(180deg,rgba(255,255,255,0.05) 0%,rgba(10,15,26,0.14) 100%) !important;border-right:1px solid rgba(255,255,255,0.18) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) div[role="dialog"] :is([data-ag-cs-nav-active="1"],[data-ag-cs-settings-nav="1"] [aria-current="page"],[data-ag-cs-settings-nav="1"] [data-state="active"]){background-color:rgba(255,255,255,0.11) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.24) 0%,rgba(255,255,255,0.04) 50%,rgba(145,212,255,0.12) 100%) !important;border:1px solid rgba(255,255,255,0.20) !important;border-top-color:rgba(255,255,255,0.44) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.44),0 4px 12px -4px rgba(0,0,0,0.35) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is(div[role="dialog"] .agy-card,div[role="dialog"] [class*="bg-card"],div[role="dialog"] .rounded-xl,div[role="dialog"] .rounded-lg.border,#ag-cs-settings-sec .divide-y,.ag-prism-wp-card,#ag-cs-settings-sec .ag-cs-about-box){background-color:rgba(255,255,255,0.06) !important;background-image:linear-gradient(140deg,rgba(255,255,255,0.13) 0%,rgba(255,255,255,0.02) 45%,rgba(145,212,255,0.06) 100%) !important;border:1px solid rgba(255,255,255,0.16) !important;border-top-color:rgba(255,255,255,0.34) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.32),0 6px 18px -8px rgba(0,0,0,0.32) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) div[role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea,.agy-select-trigger,[data-slot="toggle-group"],#ag-cs-settings-sec [role="group"]:not([data-ui-kind="switch"])){background-color:rgba(10,16,28,0.28) !important;background-image:none !important;border:1px solid rgba(255,255,255,0.18) !important;box-shadow:inset 0 1px 2px rgba(0,0,0,0.26),inset 0 -1px 0 rgba(255,255,255,0.12) !important;}',
    'html:not(#_ag_lg)[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) div[role="dialog"] :is([data-slot="toggle-group"],#ag-cs-settings-sec [role="group"]:not([data-ui-kind="switch"]))>button:is([data-pressed],[data-state="on"],[aria-pressed="true"],[aria-checked="true"]){background-color:rgba(255,255,255,0.14) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.26),rgba(255,255,255,0.05)) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.45),0 2px 8px -2px rgba(0,0,0,0.35) !important;}',
    \`\${PG_ROOT} :is(.bg-background,[class^="bg-background/"],[class*=" bg-background/"],.bg-content,[class^="bg-content/"],[class*=" bg-content/"],.bg-sidebar,[class^="bg-sidebar/"],[class*=" bg-sidebar/"])\${PG_NOT}{background-color:transparent !important;background-image:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;}\`,
    \`\${PG_ROOT} :is(aside,nav:not([aria-label*="breadcrumb" i]),.bg-sidebar,[class^="bg-sidebar/"],[class*=" bg-sidebar/"],div:is(.shrink-0,.flex-col):is(.border-r,[class^="border-r-"],[class*=" border-r"],.border-l,[class^="border-l-"],[class*=" border-l"]))\${PG_NO_WRAP}\${PG_NOT}{background-color:rgba(12,18,30,0.24) !important;background-image:linear-gradient(160deg,rgba(255,255,255,0.15) 0%,rgba(255,255,255,0.03) 36%,rgba(14,20,32,0.10) 68%,rgba(145,210,255,0.08) 100%) !important;backdrop-filter:blur(16px) saturate(190%) contrast(105%) brightness(1.05) !important;-webkit-backdrop-filter:blur(16px) saturate(190%) contrast(105%) brightness(1.05) !important;border-color:rgba(255,255,255,0.22) !important;box-shadow:inset -1px 0 0.8px rgba(255,255,255,0.32),inset 0 1px 0.6px rgba(255,255,255,0.22) !important;}\`,
    \`\${PG_ROOT} :is(.agy-card,[data-slot="card"],.surface-opaque,.agy-callout,.agy-tip-card,.agy-sidebar-raised,.bg-card,[class^="bg-card/"],[class*=" bg-card/"],:is(div,section,article,li,a):is(.bg-muted,[class^="bg-muted/"],[class*=" bg-muted/"],.bg-secondary,[class^="bg-secondary/"],[class*=" bg-secondary/"]),:is(div,section,article,li,a):is(.rounded-lg,.rounded-xl,.rounded-2xl):is(.border,[class^="border-"],[class*=" border-"]),button:is(.rounded-xl,.rounded-2xl):is(.border,[class^="border-"],[class*=" border-"]):not([class*="inline-flex"]),:is(div,ul):is(.divide-y,[class*=" divide-y"]),[data-testid="conversation-row-history"],article,table,.agy-md-table)\${PG_NO_WRAP}\${PG_NOT}{background-color:rgba(14,22,36,0.28) !important;background-image:linear-gradient(136deg,rgba(255,255,255,0.21) 0%,rgba(255,255,255,0.05) 32%,rgba(255,255,255,0.01) 58%,rgba(145,212,255,0.11) 100%) !important;backdrop-filter:blur(18px) saturate(195%) contrast(106%) brightness(1.06) !important;-webkit-backdrop-filter:blur(18px) saturate(195%) contrast(106%) brightness(1.06) !important;border:1px solid rgba(255,255,255,0.20) !important;border-top-color:rgba(255,255,255,0.48) !important;border-left-color:rgba(255,255,255,0.30) !important;border-right-color:rgba(180,220,255,0.16) !important;border-bottom-color:rgba(145,210,255,0.24) !important;box-shadow:inset 0 1.4px 1px -0.2px rgba(255,255,255,0.50),inset 1.1px 0 1px -0.2px rgba(255,255,255,0.25),inset 0 -1.4px 2px -0.3px rgba(145,210,255,0.22),inset 0 0 20px rgba(255,255,255,0.045),0 14px 32px -8px rgba(0,0,0,0.45),0 3px 10px rgba(0,0,0,0.22) !important;}\`,
    \`\${PG_ROOT} :is(.agy-card,[data-slot="card"],.bg-card,[class^="bg-card/"],[class*=" bg-card/"],div.rounded-xl.border,div.rounded-2xl.border,article) :is(div.rounded-lg,div.rounded-xl,.bg-muted,[class^="bg-muted/"],[class*=" bg-muted/"],.bg-secondary,[class^="bg-secondary/"],[class*=" bg-secondary/"])\${PG_NO_WRAP}\${PG_NOT}{background-color:rgba(255,255,255,0.065) !important;background-image:linear-gradient(138deg,rgba(255,255,255,0.16),rgba(255,255,255,0.02)) !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.32) !important;}\`,
    \`\${PG_ROOT} :is(a.rounded-lg,a.rounded-xl,a.rounded-2xl,button.rounded-xl,button.rounded-2xl,div.rounded-lg.cursor-pointer,div.rounded-xl.cursor-pointer,div.rounded-2xl.cursor-pointer,[data-testid="conversation-row-history"])\${PG_NO_WRAP}\${PG_NOT}:hover{background-color:rgba(20,31,48,0.36) !important;border-top-color:rgba(255,255,255,0.66) !important;border-left-color:rgba(255,255,255,0.42) !important;box-shadow:inset 0 1.5px 1px rgba(255,255,255,0.60),inset 0 -1.4px 2px rgba(145,212,255,0.28),0 18px 38px -8px rgba(0,0,0,0.52) !important;}\`,
    \`\${PG_ROOT} :is(:is(div,label):is(.rounded-md,.rounded-lg,.rounded-xl,.rounded-full,.agy-field):has(>input:not([type="checkbox"]):not([type="radio"]):not([type="range"])),input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not(:where(div[class*="rounded-"],label[class*="rounded-"],.agy-field)>input),textarea,select,.agy-field,.agy-textarea,.agy-select-trigger,[role="combobox"],[role="tablist"],[data-slot="tabs-list"],[data-slot="toggle-group"])\${PG_NO_WRAP}\${PG_NOT}{background-color:rgba(12,20,34,0.30) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0.03) 52%,rgba(145,212,255,0.08) 100%) !important;backdrop-filter:blur(16px) saturate(185%) !important;-webkit-backdrop-filter:blur(16px) saturate(185%) !important;border:1px solid rgba(255,255,255,0.20) !important;border-top-color:rgba(255,255,255,0.44) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.38),0 6px 18px -6px rgba(0,0,0,0.35) !important;}\`,
    \`\${PG_ROOT} :is(div[class*="rounded-"],label[class*="rounded-"],.agy-field)>input:not([type="checkbox"]):not([type="radio"]):not([type="range"])\${PG_NOT}{background:transparent !important;background-color:transparent !important;background-image:none !important;border:0 !important;box-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;}\`,
    \`\${PG_ROOT} :is([role="tab"]:is([aria-selected="true"],[data-state="active"],[data-active="true"]),button:is([aria-pressed="true"],[data-state="on"],[data-pressed]),button:is(.border,[class^="border-"],[class*=" border-"],.bg-secondary,[class^="bg-secondary/"],[class*=" bg-secondary/"],.bg-card,[class^="bg-card/"],[class*=" bg-card/"]):not(.rounded-xl):not(.rounded-2xl))\${PG_NO_WRAP}\${PG_NOT}{background-color:rgba(255,255,255,0.09) !important;background-image:linear-gradient(135deg,rgba(255,255,255,0.25) 0%,rgba(255,255,255,0.04) 50%,rgba(145,212,255,0.12) 100%) !important;backdrop-filter:blur(12px) saturate(185%) !important;-webkit-backdrop-filter:blur(12px) saturate(185%) !important;border:1px solid rgba(255,255,255,0.22) !important;border-top-color:rgba(255,255,255,0.48) !important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.46),0 4px 14px -4px rgba(0,0,0,0.34) !important;}\`,
    \`\${PG_ROOT} button:is(.bg-primary,[class^="bg-primary/"],[class*=" bg-primary/"])\${PG_NO_WRAP}\${PG_NOT}{background-color:rgba(66,138,245,0.38) !important;background-image:linear-gradient(135deg,rgba(195,230,255,0.44) 0%,rgba(86,154,255,0.16) 52%,rgba(130,200,255,0.28) 100%) !important;backdrop-filter:blur(14px) saturate(195%) !important;-webkit-backdrop-filter:blur(14px) saturate(195%) !important;border:1px solid rgba(175,222,255,0.44) !important;border-top-color:rgba(255,255,255,0.74) !important;box-shadow:inset 0 1.2px 0.8px rgba(255,255,255,0.62),0 8px 22px -6px rgba(56,130,246,0.45) !important;color:#F8FBFF !important;}\`,
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:color-mix(in srgb,var(--background,#0B0B0E) var(--ag-prism-wp-conv-scrim,10%),transparent) !important;backdrop-filter:none !important;}',
    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.surface-composer-card,[data-testid="user-message-bubble"],.agy-user-bubble,[data-testid="step-plan"],[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],.agy-takeover-frame,.ag-cs-home-panel,.agy-home .surface-glass,[data-testid="home-greeting"]){background-color:rgba(255,255,255,0.42) !important;background-image:linear-gradient(136deg,rgba(255,255,255,0.68) 0%,rgba(255,255,255,0.22) 38%,rgba(200,228,255,0.24) 100%) !important;border-color:rgba(255,255,255,0.65) !important;border-top-color:rgba(255,255,255,0.92) !important;box-shadow:inset 0 1.5px 1px rgba(255,255,255,0.90),inset 0 -1.5px 2px rgba(140,195,255,0.28),0 14px 32px -10px rgba(15,23,42,0.18) !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) [data-testid="conversation-view"]::before{display:none !important;background:none !important;}',
    'html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"]) :is([data-testid="plugin-theme-home-wallpaper"],[data-testid="plugin-theme-chat-wallpaper"],[data-testid="plugin-theme-chat-column-wallpaper"]){display:none !important;visibility:hidden !important;opacity:0 !important;pointer-events:none !important;}',
    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-ag-cs-home-sheet="1"],[data-main-content-body],[data-testid="main-content-body"],[data-testid="sidebar-split"],[data-testid="aux-pane-split"],[data-split-panes],[data-tiling-pane],[data-testid="aux-pane-split"]>div,[data-split-panes]>div,[data-testid="pane-titlebar-toolbar"]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) :is(.agy-shell,.agy-inset-shell,.agy-sheet,[data-ag-cs-home-sheet="1"],[data-main-content-body],[data-testid="main-content-body"],[data-testid="sidebar-split"],[data-testid="aux-pane-split"],[data-split-panes],[data-tiling-pane],[data-testid="aux-pane-split"]>div,[data-split-panes]>div,[data-testid="pane-titlebar-toolbar"]):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:transparent !important;background-color:transparent !important;}',
    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) .agy-sheet:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div.flex-1.min-h-0.flex.flex-col,html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) .agy-sheet:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div.flex-1.min-h-0.flex.flex-col>div.flex-1.min-w-0.h-full,html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) .agy-sheet:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div.flex-1.min-h-0.flex.flex-col,html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) .agy-sheet:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"])>div.flex-1.min-h-0.flex.flex-col>div.flex-1.min-w-0.h-full{background:transparent !important;background-color:transparent !important;}',
    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) :is(aside,[data-testid="sidebar-split"]>div:first-child,[data-side-panel-body],[data-testid="overview-panel-host"],[data-testid="side-question-panel"],[data-testid="bottom-terminal-panel"],#ag-prism-chat-sidebar):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) :is(aside,[data-testid="sidebar-split"]>div:first-child,[data-side-panel-body],[data-testid="overview-panel-host"],[data-testid="side-question-panel"],[data-testid="bottom-terminal-panel"],#ag-prism-chat-sidebar):not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background:color-mix(in srgb,var(--sidebar,var(--ag-cs-sidebar,var(--background,#F4F7FB))) 30%,transparent) !important;background-color:color-mix(in srgb,var(--sidebar,var(--ag-cs-sidebar,var(--background,#F4F7FB))) 30%,transparent) !important;}',
    'html[data-ag-prism-wallpaper="on"][data-ag-cs-theme="light"]:not([data-ag-prism-wallpaper-hole="1"]) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]),html[data-ag-prism-wallpaper="on"]:not([data-ag-prism-wallpaper-hole="1"])>body:is(.theme-light,.light-theme,.light) [data-ag-cs-conv-seat="1"]:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]){background-color:color-mix(in srgb,var(--background,#F4F7FB) var(--ag-prism-wp-conv-scrim,66%),transparent) !important;}',
    'body[data-has-browser-hole="true"] #ag-prism-wallpaper-root,body[data-has-drawer-browser-hole="true"] #ag-prism-wallpaper-root,html[data-ag-prism-wallpaper-hole="1"] #ag-prism-wallpaper-root{display:none !important;visibility:hidden !important;opacity:0 !important;}',
    '[data-testid="prism-wallpaper-slot"]{margin-top:10px;}',
    '.ag-prism-wp-card{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border-radius:var(--ag-cs-r-md,10px);border:1px solid var(--ag-cs-border-1,rgba(128,128,128,0.22));background:var(--ag-cs-tonal-2,rgba(20,22,28,0.72));}',
    'html[data-ag-cs-theme="light"] .ag-prism-wp-card,html>body:is(.theme-light,.light-theme,.light) .ag-prism-wp-card{background:var(--ag-cs-tonal-2,rgba(255,255,255,0.88));border-color:var(--ag-cs-border-1,rgba(15,23,42,0.10));}',
    '.ag-prism-wp-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;}',
    '.ag-prism-wp-meta{display:flex;flex-direction:column;gap:2px;flex:1 1 200px;min-width:0;}',
    '.ag-prism-wp-title{font-size:13px;font-weight:600;color:var(--foreground);line-height:1.35;}',
    '.ag-prism-wp-desc{font-size:11.5px;color:var(--muted-foreground);line-height:1.45;}',
    '.ag-prism-wp-path-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:100%;}',
    '.ag-prism-wp-path-input{flex:1 1 200px;min-width:0;height:30px;padding:0 9px;border-radius:var(--ag-cs-r-sm,6px);border:1px solid var(--ag-cs-border-1,rgba(128,128,128,0.28));background:var(--ag-cs-tonal-1,rgba(10,11,15,0.45));color:var(--foreground);font-size:12px;outline:none;}',
    'html[data-ag-cs-theme="light"] .ag-prism-wp-path-input,html>body:is(.theme-light,.light-theme,.light) .ag-prism-wp-path-input{background:rgba(241,245,249,0.75);}',
    '.ag-prism-wp-path-input:focus{border-color:var(--primary,#669DF6);}',
    '.ag-prism-wp-sliders{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px 18px;padding-top:2px;width:100%;}',
    '.ag-prism-wp-slider-item{display:flex;flex-direction:column;gap:5px;min-width:0;}',
    '.ag-prism-wp-slider-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--muted-foreground);}',
    '.ag-prism-wp-slider-val{font-family:var(--ag-cs-mono-stack,ui-monospace,monospace);font-size:11px;font-variant-numeric:tabular-nums;color:var(--foreground);font-weight:500;padding:1px 6px;border-radius:5px;background:var(--ag-cs-pill-bg,rgba(128,128,128,0.10));border:1px solid var(--ag-cs-border-1,rgba(128,128,128,0.18));}',
    '.ag-prism-wp-range{width:100%;margin:0;accent-color:var(--primary,#669DF6);cursor:pointer;height:18px;}',
    '.ag-prism-wp-status{font-size:11.5px;line-height:1.45;padding:6px 9px;border-radius:var(--ag-cs-r-sm,6px);border:1px solid var(--ag-cs-border-1,rgba(128,128,128,0.20));background:var(--ag-cs-pill-bg,rgba(128,128,128,0.06));color:var(--muted-foreground);}',
    '.ag-prism-wp-status[data-tone="ok"]{color:var(--foreground);border-color:rgba(74,222,128,0.32);}',
    '.ag-prism-wp-status[data-tone="warn"]{color:#D97706;border-color:rgba(217,119,6,0.35);}',
    '.ag-prism-wp-status[data-tone="error"]{color:#EF4444;border-color:rgba(239,68,68,0.38);}',
  ].join('\\n');`;

const SWARM_GLASS_INJECT = `try{if(doc.head&&(!doc.getElementById||!doc.getElementById('ag-prism-swarm-liquid-glass'))){var st=doc.createElement('style');st.id='ag-prism-swarm-liquid-glass';st.textContent=':root,:root[data-theme="dark"]{color-scheme:dark!important;--sw-bg:transparent!important;--background:transparent!important;--sw-card:rgba(16,24,38,0.28)!important;--sw-secondary:rgba(255,255,255,0.085)!important;--sw-muted:rgba(255,255,255,0.055)!important;--sw-card-border:rgba(255,255,255,0.22)!important;--sw-border:rgba(255,255,255,0.16)!important;}html,body,#root,#app,main,.main,.pane,iframe,#ov-frame,.o2-root,.o2-wrap,.o2-main,.o2-side,.o2-body,.hv-root,[class*="bg-background"],[class*="bg-sidebar"]{background:transparent!important;background-color:transparent!important;background-image:none!important;}.header,.toolbar,header,.o2-head,.o2-top,.o2-tabs,.o2-bar{background:rgba(14,20,32,0.18)!important;backdrop-filter:blur(12px) saturate(180%)!important;-webkit-backdrop-filter:blur(12px) saturate(180%)!important;box-shadow:inset 0 -1px 0 rgba(255,255,255,0.14)!important;border-color:rgba(255,255,255,0.14)!important;}.o2-lead,.o2-thg,.o2-card,.o2-box,.hv-row,.msg,.o2-btn,[class*="bg-card"]{background-color:rgba(16,24,38,0.28)!important;background-image:linear-gradient(136deg,rgba(255,255,255,0.18) 0%,rgba(255,255,255,0.04) 36%,rgba(150,212,255,0.09) 100%)!important;backdrop-filter:blur(14px) saturate(185%)!important;-webkit-backdrop-filter:blur(14px) saturate(185%)!important;border:1px solid rgba(255,255,255,0.18)!important;border-top-color:rgba(255,255,255,0.40)!important;box-shadow:inset 0 1px 0.6px rgba(255,255,255,0.42),0 8px 24px -8px rgba(0,0,0,0.40)!important;}select,input{background:rgba(16,24,38,0.32)!important;backdrop-filter:blur(12px) saturate(175%)!important;border:1px solid rgba(255,255,255,0.20)!important;box-shadow:inset 0 1px 0.5px rgba(255,255,255,0.28)!important;}';doc.head.appendChild(st);}}catch(_){}`;

function copyDirSync(src, dest) {
  if (path.resolve(src) === path.resolve(dest)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function backupOnce(filePath) {
  const bak = `${filePath}.rei-orig.bak`;
  if (!fs.existsSync(bak) && fs.existsSync(filePath) && !isDryRun) {
    fs.copyFileSync(filePath, bak);
  }
}

function triggerPrismHotReload() {
  const cfgFile = path.join(PRISM_DIR, 'config.json');
  if (!fs.existsSync(cfgFile) || isDryRun) return;
  let raw = fs.readFileSync(cfgFile, 'utf8');
  if (!isRestore) {
    raw = raw.replace(/"palette"\s*:\s*"[^"]+"/, '"palette": "host"');
  }
  const m = raw.match(/"pollIntervalMs"\s*:\s*(\d+)/);
  if (m) {
    const cur = Number(m[1]);
    const next = cur === 2500 ? 2499 : 2500;
    raw = raw.replace(/"pollIntervalMs"\s*:\s*\d+/, `"pollIntervalMs": ${next}`);
  }
  fs.writeFileSync(cfgFile, raw, 'utf8');
}

if (isRestore) {
  const targets = [
    path.join(PRISM_DIR, 'vendor', 'wallpaper', 'wallpaper-client.js'),
    path.join(PRISM_DIR, 'vendor', 'wallpaper', 'wallpaper-service.mjs'),
    path.join(PRISM_DIR, 'host-workbench-enhancer.js'),
    path.join(PRISM_DIR, 'vendor', 'host-i18n', 'swarm-i18n-runtime.js'),
  ];
  let restored = 0;
  for (const t of targets) {
    const bak = `${t}.rei-orig.bak`;
    if (fs.existsSync(bak)) {
      if (!isDryRun) fs.copyFileSync(bak, t);
      restored++;
      console.log(`[Restored] ${t}`);
    }
  }
  triggerPrismHotReload();
  console.log(restored > 0 ? `Done! Restored ${restored} Obsidian Prism files.` : 'No .rei-orig.bak backup files found.');
  process.exit(0);
}

// 1. Install native theme plugin
console.log(`[1/4] Installing native theme plugin -> ${TARGET_PLUGIN_DIR}`);
if (!isDryRun) {
  for (const sub of ['plugin.json', 'README.md', 'LICENSE', 'assets', 'themes']) {
    const s = path.join(REPO_ROOT, sub);
    const d = path.join(TARGET_PLUGIN_DIR, sub);
    if (!fs.existsSync(s)) continue;
    if (fs.statSync(s).isDirectory()) copyDirSync(s, d);
    else {
      fs.mkdirSync(path.dirname(d), { recursive: true });
      fs.copyFileSync(s, d);
    }
  }
}

// 2. Stage 1080p zero-blur full-screen wallpapers outside ~/.gemini
const isWheat = wpChoice === '7' || wpChoice.includes('wheat') || wpChoice.includes('麦');
const selectedFile = isWheat
  ? (useMp4 ? '7号_绫波丽_黄昏麦野_1080p.mp4' : '7号_绫波丽_黄昏麦野_全屏动态.webp')
  : (useMp4 ? '5号_绫波丽_摩天暮窗_1080p.mp4' : '5号_绫波丽_摩天暮窗_全屏动态.webp');

const selectedWallpaperPath = path.join(USER_WALLPAPER_DIR, selectedFile);
console.log(`[2/4] Staging 1080p full-window wallpapers -> ${USER_WALLPAPER_DIR}`);
if (!isDryRun) {
  copyDirSync(path.join(REPO_ROOT, 'wallpapers'), USER_WALLPAPER_DIR);
}

// 3. Configure & Patch Obsidian Prism if installed
if (!fs.existsSync(PRISM_DIR)) {
  console.log('[3/4] Obsidian Prism not detected in ~/.gemini/config/plugins/obsidian-prism.');
  console.log('      Native theme plugin installed! Install Obsidian Prism and re-run this script to unlock full-window Liquid Glass.');
  process.exit(0);
}

console.log(`[3/4] Applying Apple Liquid Glass patch to Obsidian Prism (${PRISM_DIR})...`);

// 3a. Write wallpaper config (blurPx: 0, centered cover)
if (!isDryRun) {
  const wpCfg = {
    version: 1,
    enabled: true,
    mediaPath: selectedWallpaperPath,
    mediaType: useMp4 ? 'video' : 'image',
    opacity: 0.72,
    blurPx: 0,
    dimOverlay: 0.18,
    convOverlay: 0.08,
    fit: 'cover',
    pauseOnBlur: false,
  };
  fs.mkdirSync(path.dirname(PRISM_WP_CFG), { recursive: true });
  fs.writeFileSync(PRISM_WP_CFG, JSON.stringify(wpCfg, null, 2) + '\n', 'utf8');
}

// 3b. Patch wallpaper-client.js (Liquid Glass CSS + 4-Theme Full-Window Auto-Sync)
const AUTO_SYNC_SNIPPET = `    let headObserver = null, lastDetectedReiKey = '', themeSyncInFlight = '', themeSyncTimer = null;
    const REI_THEMES = [
      { key: 'window', hexes: ['#8bb8e8', '#c5ddf8', '#f27289', '#0d1219'], rgbs: ['139, 184, 232', '197, 221, 248'], webp: '5号_绫波丽_摩天暮窗_全屏动态.webp', mp4: '5号_绫波丽_摩天暮窗_1080p.mp4' },
      { key: 'wheat', hexes: ['#e8ae68', '#f5d7ad', '#f08075', '#141210'], rgbs: ['232, 174, 104', '245, 215, 173'], webp: '7号_绫波丽_黄昏麦野_全屏动态.webp', mp4: '7号_绫波丽_黄昏麦野_1080p.mp4' },
      { key: 'unit00', hexes: ['#7cc0ff', '#b8dcff', '#fb5678', '#0b101b'], rgbs: ['124, 192, 255', '184, 220, 255'], webp: '零号暗夜_绫波丽_全屏动态.webp', mp4: '零号暗夜_绫波丽_全屏动态.webp' },
      { key: 'ribbons', hexes: ['#a398ff', '#d0caff', '#ff6e6c', '#100f1a'], rgbs: ['163, 152, 255', '208, 202, 255'], webp: '浮带幻境_绫波丽_全屏动态.webp', mp4: '浮带幻境_绫波丽_全屏动态.webp' },
    ];
    const REI_FILE_RE = /(?:摩天暮窗|黄昏麦野|零号暗夜|浮带幻境)/;
    function normColorHex(raw) {
      const s = String(raw || '').trim().toLowerCase();
      if (!s) return '';
      if (/^#[0-9a-f]{6}$/.test(s)) return s;
      if (/^#[0-9a-f]{8}$/.test(s)) return s.slice(0, 7);
      if (/^#[0-9a-f]{3}$/.test(s)) return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
      const m = s.match(/rgba?\\(\\s*(\\d+)[\\s,]+(\\d+)[\\s,]+(\\d+)/);
      if (m) return '#' + [m[1], m[2], m[3]].map((x) => Math.max(0, Math.min(255, Number(x))).toString(16).padStart(2, '0')).join('');
      return s;
    }
    function detectActiveReiTheme() {
      try {
        if (!doc || !win || typeof win.getComputedStyle !== 'function') return null;
        const probes = [];
        for (const el of [doc.documentElement, doc.body]) {
          if (!el) continue;
          const cs = win.getComputedStyle(el);
          for (const prop of ['--code-foreground', '--color-code-foreground', '--primary', '--color-primary', '--error', '--background']) {
            const v = normColorHex(cs.getPropertyValue(prop));
            if (v) probes.push(v);
          }
        }
        const codeEl = doc.querySelector ? doc.querySelector('code') : null;
        if (codeEl) { const cc = normColorHex(win.getComputedStyle(codeEl).color); if (cc) probes.unshift(cc); }
        for (let i = 0; i < probes.length; i++) {
          for (let j = 0; j < REI_THEMES.length; j++) if (REI_THEMES[j].hexes.includes(probes[i])) return REI_THEMES[j];
        }
        const chunks = [doc.documentElement?.getAttribute?.('style') || '', doc.body?.getAttribute?.('style') || ''];
        if (doc.head?.querySelectorAll) {
          const styles = doc.head.querySelectorAll('style:not([data-ag-owned]):not([id^="ag-"])');
          for (let k = styles.length - 1; k >= 0; k--) chunks.push(styles[k].textContent || '');
        }
        const blob = chunks.join('\\n').toLowerCase();
        if (blob) {
          for (let j = 0; j < REI_THEMES.length; j++) {
            const t = REI_THEMES[j];
            if (blob.includes(t.hexes[0]) || blob.includes(t.hexes[1]) || blob.includes(t.rgbs[0]) || blob.includes(t.rgbs[1])) return t;
          }
        }
      } catch {}
      return null;
    }
    function resolveReiWallpaperDir(curPath) {
      const ls = (() => { try { return win && win.localStorage; } catch { return null; } })();
      const p = String(curPath || state.mediaPath || '').trim();
      if (p && REI_FILE_RE.test(p)) {
        const dir = p.replace(/[\\\\/][^\\\\/]+$/, '');
        if (dir && dir !== p) { try { ls?.setItem('ag-rei-wp-dir', dir); } catch {} return dir; }
      }
      try { const cached = ls?.getItem('ag-rei-wp-dir'); if (cached) return cached; } catch {}
      return ${JSON.stringify(USER_WALLPAPER_DIR)};
    }
    async function syncThemeWallpaper(isInitial = false) {
      if (destroyed || !bridge.isOnline()) return;
      const theme = detectActiveReiTheme();
      if (!theme) return;
      const curPath = String(state.mediaPath || '');
      const isCurRei = !curPath || REI_FILE_RE.test(curPath);
      const themeChanged = Boolean(lastDetectedReiKey && lastDetectedReiKey !== theme.key);
      lastDetectedReiKey = theme.key;
      if (!isCurRei && !themeChanged) return;
      const dir = resolveReiWallpaperDir(curPath);
      if (!dir) return;
      const sep = dir.includes('\\\\') ? '\\\\' : '/';
      const preferMp4 = /\\.mp4$/i.test(curPath);
      const targetName = preferMp4 ? theme.mp4 : theme.webp;
      if (curPath && (curPath.endsWith('/' + targetName) || curPath.endsWith('\\\\' + targetName))) return;
      const nextPath = dir + sep + targetName;
      if (themeSyncInFlight === nextPath) return;
      themeSyncInFlight = nextPath;
      try {
        let saved = await bridge.saveConfig({ enabled: true, mediaPath: nextPath, blurPx: isInitial ? 0 : clampNum(state.blurPx, 0, 24, 0) });
        if ((!saved || !saved.ok) && preferMp4 && theme.webp !== theme.mp4) {
          saved = await bridge.saveConfig({ enabled: true, mediaPath: dir + sep + theme.webp, blurPx: isInitial ? 0 : clampNum(state.blurPx, 0, 24, 0) });
        }
        if (!destroyed && saved && saved.ok && saved.config) applyConfig(saved.config);
      } catch {} finally { if (themeSyncInFlight === nextPath) themeSyncInFlight = ''; }
    }
    function scheduleThemeWallpaperSync(delayMs = 60) {
      if (destroyed) return;
      if (themeSyncTimer) try { clearTimeout(themeSyncTimer); } catch {}
      themeSyncTimer = setTimeout(() => { themeSyncTimer = null; void syncThemeWallpaper(false); }, delayMs);
    }`;

const wpClientFile = path.join(PRISM_DIR, 'vendor', 'wallpaper', 'wallpaper-client.js');
if (fs.existsSync(wpClientFile)) {
  backupOnce(wpClientFile);
  let src = fs.readFileSync(wpClientFile, 'utf8');
  const cssRe = /(?:  const PG_ROOT = [\s\S]*?)?  const WALLPAPER_CSS = \[[\s\S]*?\]\.join\(['"]\\n['"]\);/;
  if (cssRe.test(src)) {
    src = src.replace(cssRe, LIQUID_GLASS_BLOCK);
    src = src.replace(
      /const curPath = \(res\.config && res\.config\.mediaPath\) \|\| ['"][^'"]+['"];/,
      `const curPath = (res.config && res.config.mediaPath) || ${JSON.stringify(selectedWallpaperPath)};`
    );
    if (!src.includes('detectActiveReiTheme')) {
      src = src.replace(
        'let htmlObserver = null, bodyObserver = null, listenersBound = false, videoPausedByRule = false, adoptedSheet = null;',
        `let htmlObserver = null, bodyObserver = null, listenersBound = false, videoPausedByRule = false, adoptedSheet = null;\n${AUTO_SYNC_SNIPPET}`
      );
      src = src.replace(
        "doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true });",
        "doc.addEventListener?.('pointerdown', onDocPointerDown, { passive: true }); doc.addEventListener?.('click', () => { if (!destroyed) scheduleThemeWallpaperSync(75); }, { passive: true, capture: true });"
      );
      src = src.replace(
        "attributeFilter: ['data-ag-cs-win-blur',",
        "attributeFilter: ['style', 'class', 'data-theme', 'data-ag-cs-palette', 'data-ag-cs-win-blur',"
      );
      src = src.replace(
        'syncVideoPlayback();\n          });',
        'syncVideoPlayback(); scheduleThemeWallpaperSync(50);\n          });\n          if (doc.head) { headObserver = new MO(() => { if (!destroyed) scheduleThemeWallpaperSync(60); }); try { headObserver.observe(doc.head, { childList: true, subtree: true, characterData: true }); } catch {} }'
      );
      src = src.replace(
        'applyConfig(res.config);',
        'applyConfig(res.config);\n          void syncThemeWallpaper(true);'
      );
    }
    if (!isDryRun) fs.writeFileSync(wpClientFile, src, 'utf8');
    console.log('      - Patched vendor/wallpaper/wallpaper-client.js (Liquid Glass + 4-Theme Auto-Sync)');
  }
}

// 3c. Patch wallpaper-service.mjs default blurPx -> 0
const wpServiceFile = path.join(PRISM_DIR, 'vendor', 'wallpaper', 'wallpaper-service.mjs');
if (fs.existsSync(wpServiceFile)) {
  backupOnce(wpServiceFile);
  let src = fs.readFileSync(wpServiceFile, 'utf8');
  src = src
    .replace(/opacity:\s*0\.38,/, 'opacity: 0.72,')
    .replace(/blurPx:\s*4,/, 'blurPx: 0,')
    .replace(/dimOverlay:\s*0\.35,/, 'dimOverlay: 0.18,');
  if (!isDryRun) fs.writeFileSync(wpServiceFile, src, 'utf8');
  console.log('      - Patched vendor/wallpaper/wallpaper-service.mjs');
}

// 3d. Patch host-workbench-enhancer.js for transparent plugin://* sidecar iframes
const enhancerFile = path.join(PRISM_DIR, 'host-workbench-enhancer.js');
if (fs.existsSync(enhancerFile)) {
  backupOnce(enhancerFile);
  let src = fs.readFileSync(enhancerFile, 'utf8');
  if (!src.includes("sigParts.push('wp:glass')")) {
    src = src.replace(
      "      ...'style|theme|palette|light-preset|accent|corners|code-font'.split('|').map((s) => ga(html, 'data-ag-cs-' + s) || ''),",
      "      ...'style|theme|palette|light-preset|accent|corners|code-font'.split('|').map((s) => ga(html, 'data-ag-cs-' + s) || ''),\n        ga(html, 'data-ag-prism-wallpaper') || '',\n        ga(html, 'data-ag-prism-wallpaper-hole') || '',"
    );
    src = src.replace(
      '      const themeType = isLight ? \'light\' : \'dark\';',
      `      const themeType = isLight ? 'light' : 'dark';
      const wpOn = ga(html, 'data-ag-prism-wallpaper') === 'on' && ga(html, 'data-ag-prism-wallpaper-hole') !== '1';
      if (wpOn) {
        vars['--background'] = 'transparent';
        vars['--body-background'] = 'transparent';
        vars['--content'] = 'transparent';
        vars['--sidebar'] = isLight ? 'rgba(255, 255, 255, 0.24)' : 'rgba(14, 20, 32, 0.16)';
        vars['--card'] = isLight ? 'rgba(255, 255, 255, 0.44)' : 'rgba(16, 23, 36, 0.30)';
        vars['--popover'] = isLight ? 'rgba(255, 255, 255, 0.72)' : 'rgba(14, 20, 32, 0.62)';
        vars['--muted'] = isLight ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.06)';
        vars['--secondary'] = isLight ? 'rgba(15, 23, 42, 0.07)' : 'rgba(255, 255, 255, 0.08)';
        vars['--border'] = isLight ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.16)';
        vars['--card-border'] = isLight ? 'rgba(255, 255, 255, 0.72)' : 'rgba(255, 255, 255, 0.24)';
        sigParts.push('wp:glass');
      }`
    );
    src = src.replace(
      "      if (!cw || typeof cw.postMessage !== 'function') return false;",
      "      if (!cw || typeof cw.postMessage !== 'function') return false;\n      try { iframe.setAttribute?.('allowtransparency', 'true'); if (iframe.style) iframe.style.backgroundColor = 'transparent'; } catch {}"
    );
    if (!isDryRun) fs.writeFileSync(enhancerFile, src, 'utf8');
  }
  console.log('      - Verified host-workbench-enhancer.js transparent iframe bridge');
}

// 3e. Patch swarm-i18n-runtime.js for Swarm OOPIF Liquid Glass
const swarmFile = path.join(PRISM_DIR, 'vendor', 'host-i18n', 'swarm-i18n-runtime.js');
if (fs.existsSync(swarmFile)) {
  backupOnce(swarmFile);
  let src = fs.readFileSync(swarmFile, 'utf8');
  if (!src.includes('ag-prism-swarm-liquid-glass')) {
    src = src.replace(
      /doc\.documentElement\.setAttribute\(ROOT_ATTR,\s*'active'\);\s*\}\s*catch\s*\(_\)\s*\{\}/,
      (m) => `${m}\n   ${SWARM_GLASS_INJECT}`
    );
    if (!isDryRun) fs.writeFileSync(swarmFile, src, 'utf8');
  }
  console.log('      - Verified vendor/host-i18n/swarm-i18n-runtime.js Swarm Liquid Glass');
}

// 4. Trigger live hot-reload
console.log('[4/4] Triggering live hot-reload...');
triggerPrismHotReload();
console.log(`Success! Active full-window dynamic wallpaper: ${selectedWallpaperPath}`);
