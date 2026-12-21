---
title: "模态对话框"
description: "以覆盖页面的对话框承载一项需要集中处理的任务。"
slug: "modal"
english: "Modal dialog"
category: "interaction"
aliases: ["弹窗", "模态窗口"]
keywords: ["居中弹出", "必须先处理", "确认操作"]
demo: "modal"
order: 25
naming: "通用术语"
usage: "需要用户暂时停下当前任务、明确确认或取消的短操作，例如发布确认和简短表单。"
comparison: "模态的关键是背景暂时不可操作，并非必须居中；非模态抽屉允许继续查看列表，气泡浮层适合触发器附近的局部设置。"
target: "确认操作"
phrase: "点击操作按钮后打开带标题、操作说明、取消和确认入口的模态对话框。打开时将焦点移入对话框，背景不可操作，Tab 与 Shift+Tab 在框内移动。按 Escape 或取消关闭，不执行确认操作；关闭后将焦点返回仍存在的触发按钮。"
sources: [{"title": "相关规范与实现参考", "url": "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/"}]
en: {"description": "Focus attention on a short task in a dialog above the page.", "usage": "Short tasks that require users to pause and explicitly confirm or cancel, such as publishing confirmation or a brief form.", "comparison": "Modality means temporarily blocking the background, not necessarily centering the panel. A nonmodal drawer keeps a list usable; a popover supports local settings beside its trigger.", "target": "Confirmation dialog", "phrase": "Clicking the action button opens a modal dialog with a title, an explanation, and cancel and confirm actions. Move focus into the dialog, make the background inert, and keep Tab and Shift+Tab navigation inside. Escape or cancel dismisses it without confirming the action; return focus to the trigger if it still exists.", "naming": "General term", "explanation": "A modal dialog focuses attention on a task that must be addressed before continuing. Its core behavior is temporarily blocking background interaction and managing focus; centering, overlays and animation describe its appearance.", "guidance": [{"heading": "When to use it", "paragraphs": ["Before publishing a project, explain its visibility and offer explicit cancel and confirm actions. A short form can also collect necessary information without leaving the page.", "Choose initial focus for the task: cancel may be appropriate for irreversible actions; a title or the start of explanatory content may be better when users need to read first."]}, {"heading": "When to choose something else", "paragraphs": ["Success feedback that needs no decision should not force users to dismiss a dialog. Long forms, multistep tasks or work requiring repeated background reference may fit a page or nonmodal layout better.", "A visual overlay alone does not create modal behavior. Closing a dialog must not implicitly confirm its action."]}, {"heading": "Comparison cases", "paragraphs": ["On a customer profile, a popover can offer two visibility choices; deleting the customer may require a modal confirmation that explains the consequences. The difference is whether the task needs to interrupt the workflow.", "An edge drawer can also be modal. If it blocks background interaction and contains focus, it needs modal behavior regardless of its position."]}, {"heading": "What to check", "paragraphs": ["Check that keyboard focus cannot enter the background, Escape and cancel do not submit, and dismissal returns to a sensible location. Plan a fallback when the original trigger is removed.", "This demo illustrates opening, closing and focus behavior; it does not publish anything. On phones, keep content scrollable and dismissal and primary actions reachable."]}]}
guidance: [{"heading": "使用场景", "paragraphs": ["在发布项目之前说明公开范围，让用户明确取消或确认；在同一页面用短表单补充必要信息。", "选择初始焦点时考虑任务：对不可撤销操作可优先聚焦取消；说明较长时可先聚焦标题或说明起点，便于理解。"]}, {"heading": "不适合的情况", "paragraphs": ["保存成功之类无需决策的反馈不宜强迫用户关闭弹窗；长表单、多步骤任务或需要反复查阅背景资料的操作应考虑页面或非模态布局。", "不要用遮罩外观代替真正的模态行为，也不要因为弹窗关闭就执行确认操作。"]}, {"heading": "对比案例", "paragraphs": ["在客户资料页修改“可见范围”两个选项，可用气泡浮层；删除客户前需要明确处理后果，可用模态对话框。区别在任务是否需要打断当前流程。", "侧边抽屉也可以是模态：如果背景不能操作且焦点限制在面板内，它仍需遵循模态规则。居中位置不是判断标准。"]}, {"heading": "使用检查", "paragraphs": ["检查键盘焦点不会进入背景，Escape 与取消不提交操作，关闭后能回到合理位置；原按钮被移除时，应安排后续焦点位置。", "本页演示用于检查打开、关闭和焦点行为，不执行真实发布。手机端需确保内容可滚动且关闭与主要操作始终可达。"]}]
---

模态对话框把用户的注意力集中到一项需要先处理的任务。它的核心是暂时限制背景交互并管理焦点；居中、遮罩和动画只是视觉呈现。
