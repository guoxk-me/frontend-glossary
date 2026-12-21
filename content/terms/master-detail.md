---
title: "主从视图"
description: "同屏保留记录列表和当前记录的详情。"
slug: "master-detail"
english: "Master-detail view"
category: "layout"
aliases: ["列表详情布局"]
keywords: ["左边列表", "右边内容", "选中即查看"]
demo: "master-detail"
order: 7
naming: "常见叫法"
usage: "需要连续选择记录并阅读详情的工作区，例如邮件、工单和联系人审核。"
comparison: "主从视图强调选中记录与详情的关联；分栏只描述空间划分，抽屉通常按需打开并关闭。"
target: "工作区"
phrase: "宽屏同屏保留记录列表与详情区域，明确标识当前选中的记录；选择另一条记录时更新详情，保留列表筛选条件和滚动位置。未选中记录时显示选择提示；没有匹配记录时显示空态，不展示上一条记录的详情。"
sources: [{"title": "相关规范与实现参考", "url": "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout"}]
en: {"description": "Keep a collection visible while showing details of the selected record.", "usage": "Workspaces for repeatedly selecting records and reading details, such as email, support tickets and contact review.", "comparison": "Master-detail describes the relationship between a selected record and its details. Split panes describe geometry; a drawer usually opens and closes on demand.", "target": "Record workspace", "phrase": "On wide screens, keep the record list and detail pane visible together and clearly mark the selected record. Selecting another record updates the details while preserving list filters and scroll position. Prompt for a selection when none is selected; when no records match, show an empty state without stale details from the previous record.", "naming": "Common term", "explanation": "Master-detail connects selecting a record with inspecting that record. It does not require a fixed left-right order; the detail pane must correspond to the current selection while users continue browsing the same list.", "guidance": [{"heading": "When to use it", "paragraphs": ["A support agent works through tickets: the list shows status and a summary, while selecting a ticket reveals its details beside the list without repeatedly opening and closing panels.", "For email or contact review with frequent record changes, preserve filters, scroll position and the selected marker to reduce repeated navigation."]}, {"heading": "When to choose something else", "paragraphs": ["Use a drawer for an occasional inspection followed by a return to the list. Comparing several records in full needs a dedicated comparison view, not repeated replacement of one detail pane.", "Two independent areas are simply a split layout. Do not force two unreadably narrow columns onto a small screen."]}, {"heading": "Comparison cases", "paragraphs": ["For customer management: keep master-detail panes visible while reviewing 20 customers continuously; open a temporary drawer for a single phone-number lookup. Choose according to sustained browsing versus a brief inspection.", "For two columns: filters on the left and results on the right describe a split layout; selecting a customer on the left and showing that customer’s profile on the right creates a master-detail relationship."]}, {"heading": "What to check", "paragraphs": ["Check that selection and details agree, changing records preserves list context, and no-selection and empty-list states are clear. Define a separate policy for switching away from unsaved edits.", "On phones, a list-to-detail flow can restore the list position on return. This demo’s pane ratio and position controls do not implement that mobile navigation flow."]}]}
guidance: [{"heading": "使用场景", "paragraphs": ["客服连续处理工单：列表显示状态与摘要，选择工单后在旁边阅读详情，不必反复打开和关闭面板。", "邮件或联系人审核中，需要频繁切换记录时，可以保留列表筛选、滚动和当前项标识，降低来回定位成本。"]}, {"heading": "不适合的情况", "paragraphs": ["偶尔查看一条记录后就返回列表，可用抽屉；需要对照多条记录的完整信息时，应设计专门的并排比较，而不是用单个详情区反复替换。", "两块内容彼此独立时只是分栏，不必称为主从视图。不要在窄屏强行保留两个不可读的窄列。"]}, {"heading": "对比案例", "paragraphs": ["同样是客户管理：连续审核 20 位客户时常驻主从区域；偶尔核对一位客户电话时临时打开抽屉。判断依据是连续浏览还是短暂查看。", "同样是左右两栏：左边筛选条件、右边结果只是分栏；左边选择客户、右边随选择展示该客户资料，才形成主从关系。"]}, {"heading": "使用检查", "paragraphs": ["检查当前项与详情一致、切换不丢列表上下文，以及无选择和空列表状态。详情有未保存编辑时，应另行明确切换前的处理规则。", "手机端可采用列表与详情分步展示，返回后恢复列表位置；本页比例与左右位置演示不代表已经实现这一手机导航流程。"]}]
---

主从视图把“选择哪条记录”和“查看这条记录”连接起来。它不要求固定左右方向；关键是详情始终对应当前选择，用户可以继续浏览同一份列表。
