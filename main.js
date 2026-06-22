// 员工培训记录与证书管理系统 - 主逻辑
(function() {
    'use strict';

    // 存储键名
    const STORAGE_KEY = 'training_records';

    // 当前筛选状态
    let currentFilter = 'all';
    let editingId = null;
    let deleteTargetId = null;

    // 初始数据
    const initialRecords = [
        {
            id: '1',
            courseName: 'React 高级开发实战',
            instructor: '张明远',
            department: '技术部',
            category: 'skill',
            hours: 24,
            credits: 8,
            progress: 100,
            comment: '通过系统学习 React 高级模式，我对组件设计有了全新的认识。特别是自定义 Hook 的封装思路，让我在后续项目中代码复用率提升了 60%。',
            createTime: Date.now() - 86400000 * 5
        },
        {
            id: '2',
            courseName: '团队领导力提升',
            instructor: '李思雨',
            department: '人事部',
            category: 'management',
            hours: 16,
            credits: 5,
            progress: 75,
            comment: '领导力不是控制，而是赋能。课程中的情境领导模型让我学会了根据不同成员的成长阶段调整管理方式。',
            createTime: Date.now() - 86400000 * 10
        },
        {
            id: '3',
            courseName: '信息安全意识培训',
            instructor: '王建国',
            department: '技术部',
            category: 'safety',
            hours: 8,
            credits: 3,
            progress: 100,
            comment: '信息安全无小事。钓鱼邮件识别、密码管理规范这些看似基础的知识点，恰恰是企业安全防线最关键的环节。',
            createTime: Date.now() - 86400000 * 15
        },
        {
            id: '4',
            courseName: 'Python 数据分析入门',
            instructor: '陈浩然',
            department: '财务部',
            category: 'skill',
            hours: 20,
            credits: 6,
            progress: 45,
            comment: '作为财务从业者，掌握数据分析技能让我不再依赖 IT 部门出报表。Pandas 处理 Excel 数据比手动操作快了 10 倍。',
            createTime: Date.now() - 86400000 * 20
        },
        {
            id: '5',
            courseName: '项目管理 PMP 认证',
            instructor: '赵晓峰',
            department: '技术部',
            category: 'management',
            hours: 35,
            credits: 10,
            progress: 30,
            comment: '',
            createTime: Date.now() - 86400000 * 25
        },
        {
            id: '6',
            courseName: '消防安全与应急处理',
            instructor: '刘安国',
            department: '销售部',
            category: 'safety',
            hours: 6,
            credits: 2,
            progress: 100,
            comment: '实操灭火器使用、疏散演练环节让我印象深刻。安全培训不能只停留在理论，肌肉记忆才是关键时刻的保障。',
            createTime: Date.now() - 86400000 * 30
        },
        {
            id: '7',
            courseName: '客户关系管理进阶',
            instructor: '孙婷婷',
            department: '销售部',
            category: 'skill',
            hours: 12,
            credits: 4,
            progress: 100,
            comment: 'CRM 系统不只是记录客户信息，更是洞察客户需求的工具。学会了数据驱动的销售策略，上季度客户留存率提升了 15%。',
            createTime: Date.now() - 86400000 * 35
        },
        {
            id: '8',
            courseName: '财务报表分析与决策',
            instructor: '周文博',
            department: '财务部',
            category: 'skill',
            hours: 18,
            credits: 6,
            progress: 0,
            comment: '',
            createTime: Date.now() - 86400000 * 40
        },
        {
            id: '9',
            courseName: '职场沟通与冲突管理',
            instructor: '林雅琪',
            department: '人事部',
            category: 'management',
            hours: 10,
            credits: 3,
            progress: 100,
            comment: '非暴力沟通的四步法——观察、感受、需要、请求，帮助我在跨部门协作中减少了 80% 的无效争论。强烈推荐每位同事学习。',
            createTime: Date.now() - 86400000 * 45
        },
        {
            id: '10',
            courseName: '职业健康与人体工学',
            instructor: '吴志强',
            department: '技术部',
            category: 'safety',
            hours: 8,
            credits: 2,
            progress: 60,
            comment: '程序员久坐危害远超想象。课程中的工位人体工学调整指南已经帮我和团队减少了颈椎不适的投诉。',
            createTime: Date.now() - 86400000 * 50
        }
    ];

    // 从localStorage获取数据
    function getData() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
            // 首次使用，初始化数据
            saveData(initialRecords);
            return initialRecords;
        } catch (e) {
            return [];
        }
    }

    // 保存数据到localStorage
    function saveData(records) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }

    // 生成唯一ID
    function genId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    // 获取类别显示文本
    function getCategoryText(category) {
        const map = {
            'skill': '技能',
            'management': '管理',
            'safety': '安全'
        };
        return map[category] || category;
    }

    // 更新统计信息
    function updateStats() {
        const records = getData();
        
        // 计算总学分
        const totalCredits = records.reduce((sum, r) => sum + (r.credits || 0), 0);
        const maxCredits = 60;
        
        // 更新顶部学分显示
        const creditsCurrent = document.querySelector('.credits-current');
        const creditsTotal = document.querySelector('.credits-total');
        if (creditsCurrent) creditsCurrent.textContent = totalCredits;
        if (creditsTotal) creditsTotal.textContent = maxCredits;
        
        // 更新统计卡片
        const totalHours = records.reduce((sum, r) => sum + (r.hours || 0), 0);
        const avgHours = records.length > 0 ? Math.round(totalHours / records.length) : 0;
        document.getElementById('avgHours').textContent = avgHours + 'h';
        document.getElementById('totalCredits').textContent = totalCredits + '/' + maxCredits;
        
        // 更新记录数量
        document.getElementById('recordCount').textContent = records.length;
        
        // 计算各类别完成率
        const categories = ['skill', 'management', 'safety'];
        categories.forEach(cat => {
            const catRecords = records.filter(r => r.category === cat);
            const completed = catRecords.filter(r => r.progress === 100).length;
            const rate = catRecords.length > 0 ? Math.round((completed / catRecords.length) * 100) : 0;
            
            const rateItem = document.querySelector(`.rate-fill.${cat}`);
            const rateValue = rateItem ? rateItem.parentElement.nextElementSibling : null;
            if (rateItem) rateItem.style.width = rate + '%';
            if (rateValue) rateValue.textContent = rate + '%';
        });
        
        // 更新年度学分目标
        const goalPercent = Math.round((totalCredits / maxCredits) * 100);
        const goalFill = document.querySelector('.goal-fill');
        const goalPercentText = document.querySelector('.goal-percent');
        const goalCurrent = document.querySelector('.goal-current');
        
        if (goalFill) {
            const circumference = 2 * Math.PI * 45;
            const offset = circumference - (goalPercent / 100) * circumference;
            goalFill.style.strokeDashoffset = offset;
        }
        if (goalPercentText) goalPercentText.textContent = goalPercent + '%';
        if (goalCurrent) goalCurrent.textContent = totalCredits + ' / ' + maxCredits + ' 学分';
    }

    // 渲染培训记录列表
    function renderRecords() {
        let records = getData();
        
        // 筛选
        if (currentFilter !== 'all') {
            records = records.filter(r => r.category === currentFilter);
        }
        
        // 按时间倒序
        records.sort((a, b) => b.createTime - a.createTime);
        
        const listContainer = document.getElementById('recordsList');
        
        if (records.length === 0) {
            listContainer.innerHTML = `
                <div class="empty-state">
                    <p>暂无培训记录</p>
                    <p>点击右下角按钮添加第一条记录</p>
                </div>
            `;
            return;
        }
        
        listContainer.innerHTML = records.map(record => `
            <div class="record-card" data-id="${record.id}">
                <div class="record-header">
                    <span class="record-title">${escapeHtml(record.courseName)}</span>
                    <span class="record-badge ${record.category}">${getCategoryText(record.category)}</span>
                </div>
                <div class="record-meta">
                    <span>📚 ${escapeHtml(record.instructor)}</span>
                    <span>🏢 ${escapeHtml(record.department)}</span>
                    <span>⏱️ ${record.hours || 0}h / ${record.credits || 0}学分</span>
                </div>
                <div class="record-progress">
                    <div class="progress-header">
                        <span>学习进度</span>
                        <span>${record.progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill ${record.progress === 100 ? 'completed' : ''}" style="width: ${record.progress}%"></div>
                    </div>
                </div>
                ${record.comment ? `<div class="record-comment">"${escapeHtml(record.comment)}"</div>` : ''}
                <div class="record-actions">
                    <button onclick="editRecord('${record.id}')">编辑</button>
                    <button class="delete" onclick="confirmDelete('${record.id}')">删除</button>
                </div>
            </div>
        `).join('');
        
        // 更新统计
        updateStats();
    }

    // 渲染心得精选
    function renderTestimonials() {
        const records = getData();
        const testimonials = records
            .filter(r => r.comment)
            .sort(() => Math.random() - 0.5)
            .slice(0, 5);
        
        const grid = document.getElementById('testimonialsGrid');
        
        grid.innerHTML = testimonials.map(record => `
            <div class="testimonial-card ${record.category}">
                <div class="testimonial-category">${getCategoryText(record.category)}</div>
                <div class="testimonial-text">"${escapeHtml(record.comment)}"</div>
                <div class="testimonial-author">
                    <span class="testimonial-course">${escapeHtml(record.courseName)}</span>
                    <span>${escapeHtml(record.instructor)} | ${escapeHtml(record.department)}</span>
                </div>
            </div>
        `).join('');
    }

    // HTML转义
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 打开添加/编辑弹窗
    function openModal(recordId) {
        const modal = document.getElementById('recordModal');
        const form = document.getElementById('recordForm');
        const modalTitle = document.getElementById('modalTitle');
        
        if (recordId) {
            // 编辑模式
            const records = getData();
            const record = records.find(r => r.id === recordId);
            if (record) {
                editingId = recordId;
                modalTitle.textContent = '编辑培训记录';
                document.getElementById('recordId').value = record.id;
                document.getElementById('courseName').value = record.courseName;
                document.getElementById('instructor').value = record.instructor;
                document.getElementById('department').value = record.department;
                document.getElementById('category').value = record.category;
                document.getElementById('hours').value = record.hours;
                document.getElementById('credits').value = record.credits;
                document.getElementById('progress').value = record.progress;
                document.getElementById('progressValue').textContent = record.progress + '%';
                document.getElementById('comment').value = record.comment || '';
            }
        } else {
            // 添加模式
            editingId = null;
            modalTitle.textContent = '添加培训记录';
            form.reset();
            document.getElementById('recordId').value = '';
            document.getElementById('progress').value = 0;
            document.getElementById('progressValue').textContent = '0%';
        }
        
        modal.classList.add('show');
    }

    // 关闭弹窗
    function closeModal() {
        document.getElementById('recordModal').classList.remove('show');
        editingId = null;
    }

    // 编辑记录
    window.editRecord = function(id) {
        openModal(id);
    };

    // 确认删除
    window.confirmDelete = function(id) {
        deleteTargetId = id;
        document.getElementById('deleteModal').classList.add('show');
    };

    // 关闭删除弹窗
    window.closeDeleteModal = function() {
        document.getElementById('deleteModal').classList.remove('show');
        deleteTargetId = null;
    };

    // 执行删除
    function doDelete() {
        if (!deleteTargetId) return;
        
        let records = getData();
        records = records.filter(r => r.id !== deleteTargetId);
        saveData(records);
        
        closeDeleteModal();
        renderRecords();
        renderTestimonials();
    }

    // 保存记录
    function saveRecord(e) {
        e.preventDefault();
        
        const record = {
            id: editingId || genId(),
            courseName: document.getElementById('courseName').value.trim(),
            instructor: document.getElementById('instructor').value.trim(),
            department: document.getElementById('department').value,
            category: document.getElementById('category').value,
            hours: parseFloat(document.getElementById('hours').value) || 0,
            credits: parseFloat(document.getElementById('credits').value) || 0,
            progress: parseInt(document.getElementById('progress').value) || 0,
            comment: document.getElementById('comment').value.trim()
        };
        
        if (!record.courseName) {
            document.getElementById('courseName').focus();
            return;
        }
        
        let records = getData();
        
        if (editingId) {
            // 更新
            const index = records.findIndex(r => r.id === editingId);
            if (index !== -1) {
                records[index] = record;
            }
        } else {
            // 添加
            record.createTime = Date.now();
            records.unshift(record);
        }
        
        saveData(records);
        closeModal();
        renderRecords();
        renderTestimonials();
    }

    // 筛选
    function handleFilter(e) {
        const btn = e.target;
        if (!btn.classList.contains('tab-btn')) return;
        
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        currentFilter = btn.getAttribute('data-filter');
        renderRecords();
    }

    // 更新进度显示
    function updateProgressValue() {
        const progress = document.getElementById('progress').value;
        document.getElementById('progressValue').textContent = progress + '%';
    }

    // 初始化
    function init() {
        // 绑定事件
        document.getElementById('recordForm').addEventListener('submit', saveRecord);
        document.getElementById('progress').addEventListener('input', updateProgressValue);
        document.querySelector('.filter-tabs').addEventListener('click', handleFilter);
        document.getElementById('confirmDelete').addEventListener('click', doDelete);
        
        // 点击遮罩关闭弹窗
        document.getElementById('recordModal').addEventListener('click', function(e) {
            if (e.target === this) closeModal();
        });
        document.getElementById('deleteModal').addEventListener('click', function(e) {
            if (e.target === this) closeDeleteModal();
        });
        
        // 渲染
        renderRecords();
        renderTestimonials();
    }

    // 启动
    document.addEventListener('DOMContentLoaded', init);
})();
