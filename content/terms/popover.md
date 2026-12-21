---
title: "气泡浮层"
description: "在触发元素附近显示一块可交互的补充内容。"
slug: "popover"
english: "Popover"
category: "interaction"
aliases: ["弹出面板", "锚定浮层"]
keywords: ["按钮旁边弹出", "小面板", "局部设置"]
demo: "popover"
order: 28
naming: "通用术语"
usage: "与当前按钮紧密相关、包含少量可操作选项的局部面板，例如可见范围或表格列设置。"
comparison: "气泡浮层可以包含控件；文字提示只提供补充说明。需要阻止背景并集中完成任务时，应采用模态对话框。"
target: "辅助设置"
phrase: "点击设置按钮后，在按钮附近打开非模态气泡浮层，提供有名称的可操作选项，背景保持可操作。再次点击触发按钮、点击外部或按 Escape 收起；从浮层内按 Escape 关闭时将焦点返回触发按钮，点击外部时保留用户的新焦点。浮层应适应视口边缘，避免内容被裁切。"
sources: [{"title": "MDN：Popover API 与非模态行为 / Popover API and nonmodal behavior", "url": "https://developer.mozilla.org/en-US/docs/Web/API/Popover_API"}]
en: {"description": "Display a small contextual panel beside its trigger.", "usage": "Small interactive panels tied to a nearby trigger, such as visibility choices or table column settings.", "comparison": "A popover can contain controls; a tooltip provides supplementary text. Use a modal dialog when a task must block the background and receive focused attention.", "target": "Contextual panel", "phrase": "Clicking the settings button opens a nonmodal popover near the button, with labeled interactive options and an interactive background. Dismiss it by clicking the trigger again, clicking outside or pressing Escape. Escape from within returns focus to the trigger; an outside click preserves the user’s new focus. Keep the popover within the viewport without clipping its content.", "naming": "General term", "explanation": "A popover places a few supplementary controls near their trigger to preserve context. This entry uses a click-triggered, nonmodal panel with an interactive background; the name “Popover” alone does not define the interaction contract.", "guidance": [{"heading": "When to use it", "paragraphs": ["Click “Project settings” to choose public or team-only visibility beside the button, or temporarily select visible columns while viewing a table.", "Specify whether choices apply immediately or require an Apply action. This demo changes visibility only within the current session; it does not persist it to a server."]}, {"heading": "When to choose something else", "paragraphs": ["For a one-sentence explanation, use a tooltip or visible helper text. Complex forms, lengthy content and critical confirmations do not belong in a small popover.", "Do not require hover to operate a form; touch users also need an explicit activation target."]}, {"heading": "Comparison cases", "paragraphs": ["For visibility settings: explain what “Team only” means with a tooltip; let users choose between public and team-only with a popover. The need for interaction determines the choice.", "For project settings: a popover can change a few local options, while an irreversible deletion may need a modal dialog explaining the consequences."]}, {"heading": "What to check", "paragraphs": ["Check positioning near viewport edges, keyboard access to options, Escape dismissal, and that an outside click does not steal focus back to the trigger.", "If the content cannot fit a narrow screen, explicitly choose a larger panel or separate page. This demo does not promise an automatic mobile drawer variant."]}]}
guidance: [{"heading": "使用场景", "paragraphs": ["点击“项目设置”，在按钮旁选择公开或仅团队可见；查看表格时临时勾选需要显示的列。", "先明确选择是立即生效还是需要“应用”。本页只演示本次会话中的可见范围选择，不代表已经保存到服务器。"]}, {"heading": "不适合的情况", "paragraphs": ["一句解释文字不需要可交互面板，可用文字提示或常显说明；复杂表单、长篇内容和关键确认不宜塞进小浮层。", "避免依赖悬停来操作表单，触屏用户也应有明确的点击入口。"]}, {"heading": "对比案例", "paragraphs": ["同样是“可见范围”：解释“仅团队”的含义用文字提示；让用户在公开与团队之间选择，用气泡浮层。是否需要操作决定了选择。", "同样是项目设置：修改少量局部选项可用浮层；需要确认不可撤销的删除操作时，用模态对话框并说明后果。"]}, {"heading": "使用检查", "paragraphs": ["检查按钮靠近屏幕边缘时的位置、键盘进入选项、Escape 关闭，以及点击外部不会把焦点抢回原按钮。", "窄屏放不下时，应明确改用更大面板或独立页面；本页演示不承诺自动切换为手机抽屉。"]}]
---

气泡浮层把少量补充操作放在触发元素附近，保留它与当前对象的关系。本词条采用点击打开、背景仍可操作的非模态形式；“Popover”这个名称本身不能替代具体交互约定。
