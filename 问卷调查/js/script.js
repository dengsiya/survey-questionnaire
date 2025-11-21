
// 数据存储和管理员密码
let surveyResponses = JSON.parse(localStorage.getItem('surveyResponses')) || [];
const ADMIN_PASSWORD = "123456"; // 你可以修改这个密码

document.addEventListener('DOMContentLoaded', function() {
    // DOM元素获取
    const questions = document.querySelectorAll('.question');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const progress = document.getElementById('progress');
    const thankYou = document.getElementById('thankYou');
    const questionSection = document.getElementById('questionSection');
    const passwordSection = document.getElementById('passwordSection');
    const dataSection = document.getElementById('dataSection');
    const adminPassword = document.getElementById('adminPassword');
    const checkPasswordBtn = document.getElementById('checkPasswordBtn');
    const passwordError = document.getElementById('passwordError');
    const exportDataBtn = document.getElementById('exportDataBtn');
    const clearDataBtn = document.getElementById('clearDataBtn');
    const backToSurveyBtn = document.getElementById('backToSurveyBtn');
    const lockDataBtn = document.getElementById('lockDataBtn');
    const logoContainer = document.getElementById('logoContainer');
    
    let currentQuestion = 0;
    const totalQuestions = questions.length;
    
    
    // 加载Logo
    function loadLogo() {
        logoContainer.innerHTML = '<img src="img/a1.png" class="logo-img" alt="盒里学">';
    }
    
    // 设置事件监听器
    function setupEventListeners() {
        // 导航按钮事件
        nextBtn.addEventListener('click', handleNextQuestion);
        prevBtn.addEventListener('click', handlePrevQuestion);
        
        // 密码验证事件
        checkPasswordBtn.addEventListener('click', handlePasswordCheck);
        adminPassword.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') checkPasswordBtn.click();
        });
        
        // 数据管理事件
        exportDataBtn.addEventListener('click', handleExportData);
        clearDataBtn.addEventListener('click', handleClearData);
        backToSurveyBtn.addEventListener('click', handleBackToSurvey);
        lockDataBtn.addEventListener('click', handleLockData);
        
        // 选项交互事件
        setupOptionInteractions();
        
        // 检查URL参数
        checkUrlParams();
    }
    
    // 检查URL参数
    function checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('admin') === 'true') {
            showPasswordSection();
        }
    }
    
    // 设置选项交互
    function setupOptionInteractions() {
        // 单选按钮交互
        document.querySelectorAll('.option').forEach(option => {
            option.addEventListener('click', function() {
                const radio = this.querySelector('input[type="radio"]');
                if (radio) {
                    radio.checked = true;
                    document.querySelectorAll('.option').forEach(opt => {
                        opt.classList.remove('selected');
                    });
                    this.classList.add('selected');
                }
            });
        });
        
        // 评分选项交互
        document.querySelectorAll('.rating-option').forEach(option => {
            option.addEventListener('click', function() {
                const question = this.closest('.question');
                question.querySelectorAll('.rating-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                this.classList.add('selected');
            });
        });
        
        // 多选选项交互
        document.querySelectorAll('.checkbox-option').forEach(option => {
            option.addEventListener('click', function() {
                const checkbox = this.querySelector('input[type="checkbox"]');
                if (checkbox) {
                    checkbox.checked = !checkbox.checked;
                    this.classList.toggle('selected', checkbox.checked);
                }
            });
        });
    }
    
    // 显示密码页面
    function showPasswordSection() {
        questionSection.style.display = 'none';
        thankYou.style.display = 'none';
        dataSection.style.display = 'none';
        passwordSection.style.display = 'block';
    }
    
    // 更新进度条
    function updateProgress() {
        const progressPercent = ((currentQuestion + 1) / totalQuestions) * 100;
        progress.style.width = `${progressPercent}%`;
    }
    
    // 显示当前问题
    function showQuestion(index) {
        questions.forEach((question, i) => {
            question.classList.toggle('active', i === index);
        });
        
        prevBtn.style.display = index === 0 ? 'none' : 'block';
        
        if (index === totalQuestions - 1) {
            nextBtn.textContent = '提交问卷';
            nextBtn.className = 'btn btn-submit';
        } else {
            nextBtn.textContent = '下一题';
            nextBtn.className = 'btn btn-next';
        }
        
        updateProgress();
    }
    
    // 处理下一题
    function handleNextQuestion() {
        if (currentQuestion === totalQuestions - 1) {
            submitSurvey();
        } else {
            currentQuestion++;
            showQuestion(currentQuestion);
        }
    }
    
    // 处理上一题
    function handlePrevQuestion() {
        if (currentQuestion > 0) {
            currentQuestion--;
            showQuestion(currentQuestion);
        }
    }
    
    // 提交问卷 - 修改为异步
    async function submitSurvey() {
        const answers = collectAnswers();
        
        try {
            // 保存到 Supabase
            const { data, error } = await supabase
                .from('survey_responses')
                .insert([answers]);
            
            if (error) throw error;
            
            // 同时保存到本地
            surveyResponses.push(answers);
            localStorage.setItem('surveyResponses', JSON.stringify(surveyResponses));
            
            questionSection.style.display = 'none';
            thankYou.style.display = 'block';
            progress.style.width = '100%';
            
            resetForm();
            
        } catch (error) {
            console.error('提交到Supabase失败，使用本地存储:', error);
            
            // 降级方案：只保存到本地
            surveyResponses.push(answers);
            localStorage.setItem('surveyResponses', JSON.stringify(surveyResponses));
            
            questionSection.style.display = 'none';
            thankYou.style.display = 'block';
            progress.style.width = '100%';
            
            resetForm();
        }
    }
    
    // 收集所有答案
    function collectAnswers() {
        return {
            timestamp: new Date().toLocaleString(),
            q1: getRadioValue('q1'),
            q2: getCheckboxValues('q2'),
            q3: getRatingValue('q3'),
            q4: getCheckboxValues('q4'),
            q5: getRatingValue('q5'),
            q6: getCheckboxValues('q6'),
            q7: getCheckboxValues('q7'),
            q8: getRadioValue('q8'),
            q9: getRadioValue('q9'),
            q10: document.getElementById('q10Input').value || '无'
        };
    }
    
    // 获取单选值
    function getRadioValue(name) {
        const selected = document.querySelector(`input[name="${name}"]:checked`);
        return selected ? selected.value : '未选择';
    }
    
    // 获取多选值
    function getCheckboxValues(name) {
        const selected = document.querySelectorAll(`input[name="${name}"]:checked`);
        return selected.length > 0 ? 
            Array.from(selected).map(input => input.value).join(', ') : '未选择';
    }
    
    // 获取评分值
    function getRatingValue(questionId) {
        const question = document.getElementById(questionId);
        const selected = question.querySelector('.rating-option.selected');
        return selected ? selected.getAttribute('data-value') : '未选择';
    }
    
    // 重置表单
    function resetForm() {
        setTimeout(() => {
            document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(input => {
                input.checked = false;
            });
            document.querySelectorAll('.option, .rating-option, .checkbox-option').forEach(el => {
                el.classList.remove('selected');
            });
            document.getElementById('q10Input').value = '';
            currentQuestion = 0;
            showQuestion(0);
        }, 100);
    }
    
    // 处理密码验证
    async function handlePasswordCheck() {
        if (adminPassword.value === ADMIN_PASSWORD) {
            passwordSection.style.display = 'none';
            dataSection.style.display = 'block';
            await displaySurveyData();
        } else {
            passwordError.style.display = 'block';
            adminPassword.value = '';
            setTimeout(() => {
                passwordError.style.display = 'none';
            }, 3000);
        }
    }
    
    // 处理数据导出
    function handleExportData() {
        const dataStr = JSON.stringify(surveyResponses, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `盒里学_问卷数据_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }
    
    // 处理清空数据 - 修改为异步
    async function handleClearData() {
        if (confirm('确定要清空所有收集的数据吗？此操作会清除云端和本地数据，不可恢复！')) {
            try {
                // 清空 Supabase 数据
                const { error } = await supabase
                    .from('survey_responses')
                    .delete()
                    .neq('id', 0);
                
                if (error) throw error;
                
                // 清空本地数据
                surveyResponses = [];
                localStorage.setItem('surveyResponses', JSON.stringify(surveyResponses));
                
                await displaySurveyData();
                alert('云端和本地数据已清空！');
                
            } catch (error) {
                console.error('清空数据失败:', error);
                alert('清空失败，请重试');
            }
        }
    }
    
    // 处理返回问卷
    function handleBackToSurvey() {
        dataSection.style.display = 'none';
        questionSection.style.display = 'block';
        thankYou.style.display = 'none';
        passwordSection.style.display = 'none';
    }
    
    // 处理锁定数据
    function handleLockData() {
        dataSection.style.display = 'none';
        passwordSection.style.display = 'block';
        adminPassword.value = '';
    }
    
    // 显示数据 - 修改为异步
    async function displaySurveyData() {
        // 重新加载最新数据
        await loadRemoteData();
        updateStats();
        displayResponses();
    }
    
    // 更新统计信息
    function updateStats() {
        const totalResponses = document.getElementById('totalResponses');
        const studentPercentage = document.getElementById('studentPercentage');
        const avgInterest = document.getElementById('avgInterest');
        const completionRate = document.getElementById('completionRate');
        
        totalResponses.textContent = surveyResponses.length;
        
        // 计算学生比例
        const students = surveyResponses.filter(response => response.q1 === '是').length;
        studentPercentage.textContent = surveyResponses.length > 0 ? 
            Math.round((students / surveyResponses.length) * 100) + '%' : '0%';
        
        // 计算平均兴趣度
        const interestScores = surveyResponses.map(response => parseInt(response.q5) || 0);
        const avgScore = interestScores.length > 0 ? 
            (interestScores.reduce((a, b) => a + b, 0) / interestScores.length).toFixed(1) : '0';
        avgInterest.textContent = avgScore;
        
        // 计算完成率
        const completed = surveyResponses.filter(response => 
            response.q1 !== '未选择' && response.q10 !== '无'
        ).length;
        completionRate.textContent = surveyResponses.length > 0 ? 
            Math.round((completed / surveyResponses.length) * 100) + '%' : '0%';
    }
    
    // 显示详细回复
    function displayResponses() {
        const responsesList = document.getElementById('responsesList');
        responsesList.innerHTML = '';
        
        surveyResponses.forEach((response, index) => {
            const responseItem = document.createElement('div');
            responseItem.className = 'response-item';
            responseItem.innerHTML = `
                <div class="response-header">
                    <span>回复 #${index + 1}</span>
                    <span>${response.timestamp}</span>
                </div>
                <div class="response-answers">
                    <div class="answer-item"><strong>身份:</strong> ${response.q1}</div>
                    <div class="answer-item"><strong>学习方式:</strong> ${response.q2}</div>
                    <div class="answer-item"><strong>游戏化学习了解度:</strong> ${response.q3}</div>
                    <div class="answer-item"><strong>学习痛点:</strong> ${response.q4}</div>
                    <div class="answer-item"><strong>盲盒兴趣度:</strong> ${response.q5}</div>
                    <div class="answer-item"><strong>知识类型偏好:</strong> ${response.q6}</div>
                    <div class="answer-item"><strong>功能偏好:</strong> ${response.q7}</div>
                    <div class="answer-item"><strong>付费意愿:</strong> ${response.q8}</div>
                    <div class="answer-item"><strong>使用时间:</strong> ${response.q9}</div>
                    <div class="answer-item"><strong>建议:</strong> ${response.q10}</div>
                </div>
            `;
            responsesList.appendChild(responseItem);
        });
    }
    
   
});