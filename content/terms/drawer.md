---
title: "右侧详情抽屉"
description: "在当前页面侧边展开详情，保留列表上下文。"
slug: "drawer"
english: "Detail drawer"
category: "interaction"
aliases: ["侧边详情面板", "详情抽屉"]
keywords: ["点击订单", "右边滑出来", "不跳转", "看详情", "客户详情", "临时查看", "保留列表"]
demo: "drawer"
order: -3
naming: "常见叫法"
usage: "从列表中临时查看一条记录，并保留筛选条件、滚动位置和其他记录入口。"
comparison: "抽屉描述侧边出现的形式，不决定是否模态；主从视图强调列表与详情的持续关联，模态对话框强调暂时阻止背景操作。"
target: "记录详情"
phrase: "选择一条记录后打开非模态详情抽屉，保留列表、筛选条件和滚动位置，列表仍可选择其他记录。打开后将焦点移入详情；在详情内按 Escape 或使用关闭按钮收起，并将焦点返回仍存在的触发按钮。"
sources: [{"title": "WAI-ARIA APG：模态对话框行为 / Modal dialog behavior", "url": "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/"}]
en: {"description": "Reveal details from an edge while preserving the current page context.", "usage": "Inspect a record temporarily while retaining filters, scroll position and access to other records.", "comparison": "A drawer describes an edge panel, not its modality. Master-detail keeps selection and details connected; a modal dialog temporarily blocks background interaction.", "target": "Record details", "phrase": "Selecting a record opens a nonmodal detail drawer while preserving the list, filters and scroll position; other records remain selectable. Move focus into the details on opening. Escape within the details or the close button dismisses the drawer and returns focus to the trigger if it still exists.", "naming": "Common term", "explanation": "A detail drawer supports a temporary inspection before returning to the same list position. It may overlay or push the content and may be modal or nonmodal; specify these choices separately. This demo uses a nonmodal drawer and keeps the list interactive.", "guidance": [{"heading": "When to use it", "paragraphs": ["A support agent checks shipping information in an order list, then closes the panel and continues with the same batch: a drawer preserves context for a short inspection.", "For a quick contact lookup, keep the customer list interactive and update the details when another customer is selected; explicitly request a nonmodal drawer."]}, {"heading": "When to choose something else", "paragraphs": ["For sustained reading and repeated record selection, use a persistent master-detail view. Complex editing, multistep work or a detail view that needs its own shareable address usually belongs on a separate page.", "“Slide in from the right” does not imply a blocked background. A modal drawer also needs explicit background blocking, contained focus and dismissal rules."]}, {"heading": "Comparison cases", "paragraphs": ["For the same customer list: use a drawer to look up a phone number and close it; use master-detail to review records continuously. Both can look like two columns, but the detail pane has a different lifetime.", "On the same order page: a drawer can show line items, while a modal dialog can request final confirmation before cancellation. Position and background interaction are separate decisions."]}, {"heading": "What to check", "paragraphs": ["Check that dismissal preserves filters, scroll position and focus. Direction and duration controls enter the requirement; the sample orders do not become business requirements.", "On phones, decide separately between a full-width detail view and a modal drawer, including how to return. This demo does not implement all of these mobile variants."]}]}
guidance: [{"heading": "使用场景", "paragraphs": ["客服在订单列表中核对收货信息，关闭后继续处理同一批记录：抽屉保留列表上下文，适合短时间查看。", "客户列表中快速查看联系人资料时，可让列表继续操作，选择另一位客户直接更新详情；需明确这是非模态抽屉。"]}, {"heading": "不适合的情况", "paragraphs": ["需要不断切换记录并长时间阅读详情时，常驻的主从视图更直接；复杂编辑、多步骤流程或需要独立分享地址的详情通常应使用独立页面。", "不能仅写“从右边弹出”就默认锁定背景。如果采用模态抽屉，还需明确背景不可操作、焦点限制与关闭方式。"]}, {"heading": "对比案例", "paragraphs": ["同样是查看客户：偶尔查看电话后关闭，选详情抽屉；连续逐条核对资料，选主从视图。两者可以具有相似的左右外观，但详情的持续性不同。", "同样是在订单页：查看商品明细可以用抽屉；执行取消订单前的最终确认更适合模态对话框。位置与是否阻止背景操作是两件事。"]}, {"heading": "使用检查", "paragraphs": ["检查关闭后筛选、滚动位置和焦点是否保留；本页方向与时长参数会进入需求描述，示例订单内容不会自动成为业务要求。", "手机端应另行决定全宽详情还是模态抽屉，并说明返回方式；本页演示不代表已经实现这些移动端变体。"]}]
---

详情抽屉让用户暂时查看一条记录，再回到原来的列表位置。它可以覆盖正文或让正文让位，也可以采用模态或非模态行为，这些都需要单独说明。本页演示采用列表仍可操作的非模态方式。
