---
title: "文字提示"
description: "在悬停或聚焦时显示简短的补充说明。"
slug: "tooltip"
english: "Tooltip"
category: "interaction"
aliases: ["悬浮提示", "工具提示"]
keywords: ["鼠标放上去显示解释", "图标说明"]
demo: "tooltip"
order: 27
naming: "通用术语"
usage: "补充解释已有名称的图标按钮、缩写或指标，不承载完成任务必需的唯一说明。"
comparison: "文字提示不包含按钮、链接或输入框；需要在浮层内操作时用气泡浮层，必要说明或错误信息应常显。"
target: "辅助提示"
phrase: "悬停触发元素或使其获得键盘焦点时，显示与触发元素关联的简短文字提示，焦点仍留在触发元素。指针移入提示内容时保持显示；悬停和焦点均离开后隐藏，也可按 Escape 关闭。提示中不放交互控件，不替代控件名称；触屏用户所需的必要说明应常显。"
sources: [{"title": "WAI-ARIA APG：Tooltip（完善中 / Work in progress）", "url": "https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/"}, {"title": "WCAG：悬停或聚焦内容 / Content on hover or focus", "url": "https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html"}]
en: {"description": "Show a short explanation on hover or keyboard focus.", "usage": "Supplement an already named icon button, abbreviation or metric without becoming the only source of information required to complete a task.", "comparison": "A tooltip contains no buttons, links or inputs. Use a popover for actions inside a panel, and keep essential guidance or errors visible.", "target": "Icon control", "phrase": "Show a brief tooltip associated with its trigger on hover or keyboard focus, leaving focus on the trigger. Keep it visible while the pointer is over the tooltip; hide it when neither hover nor focus remains, or dismiss it with Escape. Include no interactive controls and do not replace the control’s name. Keep essential guidance visible for touch users.", "naming": "General term", "explanation": "A tooltip adds context to a control or term that users can already identify. Users should not need to discover hidden text to know what a button does or how to complete a task. The tooltip itself does not receive focus.", "guidance": [{"heading": "When to use it", "paragraphs": ["An Export button already has a name; a tooltip can clarify its export scope. A note beside a metric can explain an abbreviation. Keep both supplementary.", "Support both pointer hover and keyboard focus, use concise wording, and allow users to keep reading after moving the pointer over the tooltip."]}, {"heading": "When to choose something else", "paragraphs": ["Required input rules, error reasons and important risks should be visible on the page. Use a popover when users need options or a “Learn more” link.", "An icon-only button still needs its own accessible name. Do not rely on tooltip text alone, and do not assume reliable hover on a touchscreen."]}, {"heading": "Comparison cases", "paragraphs": ["For a help entry: a tooltip can explain the meaning of “Active customers”; choosing a reporting period or following a help link needs a popover or visible content.", "For an input: an optional abbreviation explanation may use a tooltip; “Use at least 12 characters” is required guidance and belongs beside the field."]}, {"heading": "What to check", "paragraphs": ["Check that keyboard focus reveals the tooltip, Escape dismisses it without moving focus, moving the pointer over it allows continued reading, and it contains no focusable controls.", "On phones, verify that essential guidance remains visible. The APG Tooltip pattern is still a work in progress; also consult the WCAG guidance on dismissible, hoverable and persistent content."]}]}
guidance: [{"heading": "使用场景", "paragraphs": ["“导出”按钮已经有名称，提示可进一步说明导出范围；指标旁的说明可解释一个缩写。提示只承担补充作用。", "同时提供鼠标悬停和键盘聚焦入口，保持文案简短；指针移入提示时应允许用户继续阅读。"]}, {"heading": "不适合的情况", "paragraphs": ["必填规则、错误原因和重要风险应在页面上直接可见，不能只藏在提示里；需要“了解更多”链接或选项时，改用气泡浮层。", "纯图标按钮仍需独立的可访问名称，不能只依赖悬停后的文字提示。触屏没有稳定的悬停行为。"]}, {"heading": "对比案例", "paragraphs": ["同样是一个帮助入口：只解释“活跃客户”的统计含义，可以用文字提示；需要选择统计周期或点击帮助链接，应使用气泡浮层或常显内容。", "同样是输入框说明：可选的缩写解释可放提示；“密码至少 12 位”是完成输入所需的信息，应放在字段旁。"]}, {"heading": "使用检查", "paragraphs": ["检查键盘聚焦能显示提示，Escape 可关闭且不移动焦点，鼠标移入提示后仍可阅读，提示内没有可聚焦控件。", "手机上检查必要说明是否仍可见。参考资料中的 APG Tooltip 模式仍在完善中；悬停内容可关闭、可移入和持续可见的要求另参见 WCAG 说明。"]}]
---

文字提示用于补充理解一个已经能识别的控件或术语。用户不应先发现一个隐藏提示，才能知道按钮是什么或如何完成操作。提示本身不接收焦点。
