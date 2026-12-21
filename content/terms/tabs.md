---
title: "标签页"
description: "在同一内容区域中切换彼此相关的视图。"
slug: "tabs"
english: "Tabs"
category: "interaction"
aliases: ["选项卡", "页签"]
keywords: ["同一块切换内容", "不同标签切换"]
demo: "tabs"
order: 30
naming: "通用术语"
usage: "同一对象下彼此相关的同级内容，例如项目的概览、成员和设置。"
comparison: "标签页切换同级内容面板；筛选器缩小同一份内容的范围；主导航前往不同页面；步骤条表达先后顺序。"
target: "详情区域"
phrase: "在同一位置用水平标签页切换相关内容，每次显示一个面板，并明确选中状态与键盘焦点。Tab 进入当前标签，左右方向键移动标签焦点；面板可即时显示时随焦点切换，需等待加载时使用 Enter 或空格确认。为标签与面板建立可访问关联，隐藏面板中的控件不可进入键盘焦点顺序。"
sources: [{"title": "相关规范与实现参考", "url": "https://www.w3.org/WAI/ARIA/apg/patterns/tabs/"}]
en: {"description": "Switch between related views within a single section.", "usage": "Related peer sections of the same object, such as a project’s overview, members and settings.", "comparison": "Tabs switch peer content panels; filters narrow one collection; primary navigation leads to different pages; a stepper expresses an ordered sequence.", "target": "Related panels", "phrase": "Use horizontal tabs to switch related content in one location, showing one panel at a time with distinct selection and keyboard focus. Tab enters the current tab; Left and Right Arrow move tab focus. Activate on focus when panels appear immediately; use Enter or Space to confirm when loading introduces a delay. Expose the tab-panel relationships and exclude hidden-panel controls from keyboard focus order.", "naming": "General term", "explanation": "Tabs switch peer sections of the same object within a stable content area, helping users retain their place. Labels should describe each panel, and selection must not rely on color alone.", "guidance": [{"heading": "When to use it", "paragraphs": ["A project detail view contains overview, members and settings. Users inspect one section at a time without a required sequence.", "When panels appear immediately, arrow-key focus can activate them automatically. Prefer explicit activation when loading would make each focus movement wait."]}, {"heading": "When to choose something else", "paragraphs": ["If All, Pending and Completed only narrow the same order list, expose them as filters. Use navigation links for module changes and step-based navigation for a required sequence.", "Use side-by-side content when users need to compare sections at once. Too many tabs or long labels call for regrouping, not inaccessible overflow."]}, {"heading": "Comparison cases", "paragraphs": ["On a customer page, Profile, Activity and Settings select different panels and suit tabs; Active and Disabled merely narrow the customer list and act as filters.", "Overview, Members and Settings can be visited in any order; Enter details, Confirm and Complete depend on a sequence and should be expressed as steps."]}, {"heading": "What to check", "paragraphs": ["Check arrow-key movement, Tab access to the panel, selected state and hidden-panel focus behavior. This demo has immediately available content and therefore suits automatic activation.", "Specify whether form inputs survive tab switches; never silently discard unsaved edits. On narrow screens, make every tab reachable and readable."]}]}
guidance: [{"heading": "使用场景", "paragraphs": ["项目详情分为概览、成员、设置，用户一次查看一类信息；各面板之间没有必须遵循的先后步骤。", "面板能立即显示时可随方向键焦点自动切换；需要网络等待时宜采用手动确认，避免每次移动焦点都触发等待。"]}, {"heading": "不适合的情况", "paragraphs": ["“全部、待处理、已完成”若只是筛选同一订单列表，应表达筛选条件；跨模块跳转应使用导航链接；必须依次完成的流程应采用步骤式导航。", "需要同时比较多组信息时，并排展示可能更合适。标签太多或名称过长时，应重新分组，不要把关键标签挤出可操作范围。"]}, {"heading": "对比案例", "paragraphs": ["同样是客户页：“资料、活动、设置”切换不同面板，适合标签页；“活跃、停用”只是限制客户列表范围，属于筛选。", "同样是三个入口：“概览、成员、设置”允许任意顺序查看；“填写资料、确认信息、完成”有先后依赖，应该表达为步骤。"]}, {"heading": "使用检查", "paragraphs": ["检查方向键移动、Tab 进入面板、选中状态和隐藏面板的焦点行为；本页示例内容即时可用，因此适合自动激活。", "表单内容是否跨标签保留需另行说明，不能把未保存编辑静默丢掉。窄屏要确保每个标签都能到达并读清。"]}]
---

标签页把同一个对象的同级信息放在固定内容区域中切换，帮助用户保持当前位置。标签名称应说明面板内容，不能仅靠选中颜色表达状态。
