class ConversationGame {
    constructor() {
        this.questions = [];
        this.askedQuestions = new Set();
        this.currentQuestion = null;
        this.score = 0;
        this.questionsAsked = 0;
        this.questionsAnswered = 0;
        this.startTime = Date.now();
        this.currentCategory = 'all';
        this.gameStats = {
            totalQuestions: 0,
            answeredQuestions: 0,
            averageScore: 0,
            totalTime: 0
        };
        
        // Multiplayer properties
        this.roomId = null;
        this.isHost = false;
        this.players = [];
        this.socket = null;
        this.isOnline = false;
        
        this.initializeQuestions();
        this.initializeEventListeners();
        this.updateDisplay();
        this.startTimer();
        this.checkForRoomInURL();
    }

    initializeQuestions() {
        this.questions = [
            // أسئلة شخصية
            { text: "ما هي أجمل ذكريات طفولتك مع Tyush؟", category: "personal", points: 5 },
            { text: "إذا كان بإمكانك العشاء مع أي شخص، حي أو ميت، من سيكون؟", category: "personal", points: 5 },
            { text: "ما هو أكثر شيء عفوي قمت به في حياتك؟", category: "personal", points: 4 },
            { text: "ما هو أكبر خوف لديك ولماذا؟", category: "personal", points: 6 },
            { text: "صف يومك المثالي من الصباح حتى المساء.", category: "personal", points: 5 },
            { text: "ما هو الشيء الذي تجيده حقاً ولا يعرفه معظم الناس؟", category: "personal", points: 4 },
            { text: "إذا كان بإمكانك العيش في أي مكان في العالم، أين سيكون؟", category: "personal", points: 4 },
            { text: "ما هو أفضل إطراء تلقيتيه في حياتك؟", category: "personal", points: 3 },
            { text: "ما هو أكثر موقف محرج حدث معك؟", category: "personal", points: 5 },
            { text: "ما هو الشيء الذي كنت تريدين تعلمه دائماً؟", category: "personal", points: 4 },
            { text: "كيف تريدين أن تتذكرك Tyush بعد 10 سنوات؟", category: "personal", points: 5 },

            // أسئلة ممتعة ومرحة
            { text: "إذا كنت بطل خارق، ما ستكون قوتك المفضلة؟", category: "fun", points: 3 },
            { text: "ما هي أغنية الكاريوكي المفضلة لديك؟", category: "fun", points: 3 },
            { text: "إذا كان بإمكانك أن تكوني أي حيوان ليوم واحد، ماذا ستكونين؟", category: "fun", points: 3 },
            { text: "ما هو أغرب مزيج طعام تستمتعين به فعلاً؟", category: "fun", points: 4 },
            { text: "إذا كان عليك حذف تطبيق واحد من هاتفك، ما سيكون؟", category: "fun", points: 3 },
            { text: "ما هو الإيموجي الأكثر استخداماً لديك؟", category: "fun", points: 2 },
            { text: "إذا كان بإمكانك امتلاك أي حيوان أليف (حقيقي أو خيالي)، ما سيكون؟", category: "fun", points: 3 },
            { text: "ما هو برنامج أو فيلم التسلية المذنب المفضل لديك؟", category: "fun", points: 3 },
            { text: "إذا كان بإمكانك أكل نوع واحد من المطبخ لبقية حياتك، ما سيكون؟", category: "fun", points: 4 },
            { text: "ما هي أطرف نكتة تعرفينها؟", category: "fun", points: 4 },
            { text: "ما هو أكثر شيء يضحك Tyush عندما تفعلينه؟", category: "fun", points: 4 },

            // أسئلة عميقة ومفكرة
            { text: "ما رأيك في معنى الحياة؟", category: "deep", points: 7 },
            { text: "إذا كان بإمكانك تغيير شيء واحد في العالم، ما سيكون؟", category: "deep", points: 6 },
            { text: "ما هي فلسفتك في السعادة؟", category: "deep", points: 6 },
            { text: "ما هو الشيء الذي تؤمنين به ولا يؤمن به معظم الناس؟", category: "deep", points: 6 },
            { text: "كيف تعرفين النجاح؟", category: "deep", points: 5 },
            { text: "ما هو أهم درس علمتك إياه الحياة؟", category: "deep", points: 7 },
            { text: "إذا كان بإمكانك إعطاء نفسك الصغيرة نصيحة واحدة، ما ستكون؟", category: "deep", points: 6 },
            { text: "ما هو الشيء الذي تشكرين عليه ولكن غالباً ما تأخذينه كأمر مسلم به؟", category: "deep", points: 5 },
            { text: "كيف تريدين أن تتذكرك الناس؟", category: "deep", points: 6 },
            { text: "ما الفرق بين أن تكوني وحيدة وأن تكوني وحيدة؟", category: "deep", points: 6 },
            { text: "ما هو الشيء الذي تعتقدين أن Tyush لا يعرفه عنك بعد؟", category: "deep", points: 6 },

            // أسئلة الأحلام والمستقبل
            { text: "أين ترين نفسك خلال 10 سنوات؟", category: "future", points: 5 },
            { text: "ما هو أكبر حلم لم تحققه بعد؟", category: "future", points: 6 },
            { text: "إذا لم يكن المال عاملاً، ماذا ستفعلين بحياتك؟", category: "future", points: 6 },
            { text: "ما هو شيء واحد تريدين إنجازه هذا العام؟", category: "future", points: 4 },
            { text: "إذا كان بإمكانك البدء من جديد، ما المهنة التي ستختارينها؟", category: "future", points: 5 },
            { text: "ما هي خطتك المثالية للتقاعد؟", category: "future", points: 5 },
            { text: "إذا كان بإمكانك السفر إلى أي مكان في العالم، أين ستذهبين أولاً؟", category: "future", points: 4 },
            { text: "ما هي المهارة التي تريدين إتقانها خلال الـ 5 سنوات القادمة؟", category: "future", points: 4 },
            { text: "إذا كان بإمكانك كتابة كتاب، عن ماذا سيكون؟", category: "future", points: 5 },
            { text: "ما هو شيء تريدين فعله قبل أن تبلغي الـ 30؟", category: "future", points: 4 },
            { text: "ما هو المكان الذي تريدين زيارته مع Tyush؟", category: "future", points: 5 },

            // أسئلة عشوائية
            { text: "ما هو آخر شيء جعلك تضحكين بصوت عالي؟", category: "random", points: 3 },
            { text: "إذا كان بإمكانك الحصول على أي قوة خارقة ليوم واحد فقط، ما ستكون؟", category: "random", points: 3 },
            { text: "ما هي رائحتك المفضلة ولماذا؟", category: "random", points: 3 },
            { text: "إذا كان بإمكانك أن تكوني مشهورة لشيء ما، ما سيكون؟", category: "random", points: 4 },
            { text: "ما هو أغرب حلم حلمت به؟", category: "random", points: 4 },
            { text: "إذا كان بإمكانك العشاء مع شخصيتك الخيالية المفضلة، من سيكون؟", category: "random", points: 4 },
            { text: "ما هو الشيء الذي تفعلينه وتعتقدين أن لا أحد آخر يفعله؟", category: "random", points: 4 },
            { text: "إذا كان بإمكانك السفر عبر الزمن، هل ستذهبين إلى الماضي أم المستقبل؟", category: "random", points: 4 },
            { text: "ما هي طريقتك المفضلة لإضاعة الوقت؟", category: "random", points: 3 },
            { text: "إذا كان بإمكانك الحصول على أي وظيفة ليوم واحد فقط، ما ستكون؟", category: "random", points: 4 },
            { text: "ما هو الشيء الذي تريدين أن تعرفيه عن Tyush أكثر؟", category: "random", points: 4 }
        ];
    }

    initializeEventListeners() {
        // Add touch event support for mobile
        const addTouchSupport = (element, callback) => {
            element.addEventListener('click', callback);
            element.addEventListener('touchend', (e) => {
                e.preventDefault();
                callback();
            });
        };

        addTouchSupport(document.getElementById('next-question'), () => this.getNextQuestion());
        addTouchSupport(document.getElementById('skip-question'), () => this.skipQuestion());
        addTouchSupport(document.getElementById('submit-answer'), () => this.submitAnswer());
        addTouchSupport(document.getElementById('reset-game'), () => this.resetGame());
        addTouchSupport(document.getElementById('show-stats'), () => this.showStats());
        
        // Online multiplayer buttons
        addTouchSupport(document.getElementById('create-room'), () => this.createRoom());
        addTouchSupport(document.getElementById('join-room'), () => this.showJoinModal());
        addTouchSupport(document.getElementById('join-room-btn'), () => this.joinRoom());
        addTouchSupport(document.getElementById('copy-link'), () => this.copyRoomLink());
        
        // Category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            addTouchSupport(btn, (e) => this.changeCategory(btn.dataset.category));
        });

        // Modal close
        document.querySelectorAll('.close').forEach(closeBtn => {
            addTouchSupport(closeBtn, () => this.closeModal());
        });
        
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
        
        // Prevent zoom on double tap for mobile
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }

    getNextQuestion() {
        const availableQuestions = this.getAvailableQuestions();
        
        if (availableQuestions.length === 0) {
            this.showMessage("No more questions available in this category! Try changing categories or reset the game.");
            return;
        }

        const randomIndex = Math.floor(Math.random() * availableQuestions.length);
        this.currentQuestion = availableQuestions[randomIndex];
        
        this.askedQuestions.add(this.currentQuestion.text);
        this.questionsAsked++;
        
        this.displayQuestion();
        this.showAnswerSection();
        this.updateDisplay();
    }

    getAvailableQuestions() {
        let filtered = this.questions.filter(q => !this.askedQuestions.has(q.text));
        
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(q => q.category === this.currentCategory);
        }
        
        return filtered;
    }

    displayQuestion() {
        document.getElementById('question-text').textContent = this.currentQuestion.text;
        document.getElementById('question-category').textContent = this.currentQuestion.category;
        
        // Add animation
        const card = document.getElementById('question-card');
        card.style.animation = 'none';
        card.offsetHeight; // Trigger reflow
        card.style.animation = 'fadeIn 0.5s ease';
    }

    showAnswerSection() {
        document.getElementById('answer-section').style.display = 'block';
        document.getElementById('answer-input').focus();
    }

    hideAnswerSection() {
        document.getElementById('answer-section').style.display = 'none';
        document.getElementById('answer-input').value = '';
    }

    submitAnswer() {
        const answer = document.getElementById('answer-input').value.trim();
        
        if (!answer) {
            this.showMessage("Please write an answer before submitting!");
            return;
        }

        this.score += this.currentQuestion.points;
        this.questionsAnswered++;
        
        this.hideAnswerSection();
        this.updateDisplay();
        
        // Show success message
        this.showMessage(`Great answer! You earned ${this.currentQuestion.points} points!`, 'success');
        
        // Auto-get next question after a delay
        setTimeout(() => {
            this.getNextQuestion();
        }, 2000);
    }

    skipQuestion() {
        if (this.currentQuestion) {
            this.hideAnswerSection();
            this.showMessage("Question skipped! Let's try another one.");
            setTimeout(() => {
                this.getNextQuestion();
            }, 1000);
        }
    }

    changeCategory(category) {
        this.currentCategory = category;
        
        // Update active button
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.showMessage(`Category changed to: ${category.charAt(0).toUpperCase() + category.slice(1)}`);
    }

    resetGame() {
        if (confirm("Are you sure you want to reset the game? All progress will be lost.")) {
            this.askedQuestions.clear();
            this.score = 0;
            this.questionsAsked = 0;
            this.questionsAnswered = 0;
            this.startTime = Date.now();
            this.currentQuestion = null;
            
            document.getElementById('question-text').textContent = "Ready to start? Click the button below!";
            document.getElementById('question-category').textContent = '';
            this.hideAnswerSection();
            this.updateDisplay();
            
            this.showMessage("Game reset! Ready for a fresh start!");
        }
    }

    showStats() {
        this.updateGameStats();
        this.displayStats();
        document.getElementById('stats-modal').style.display = 'block';
    }

    updateGameStats() {
        this.gameStats.totalQuestions = this.questionsAsked;
        this.gameStats.answeredQuestions = this.questionsAnswered;
        this.gameStats.averageScore = this.questionsAnswered > 0 ? Math.round(this.score / this.questionsAnswered) : 0;
        this.gameStats.totalTime = this.getFormattedTime(Date.now() - this.startTime);
    }

    displayStats() {
        document.getElementById('total-questions').textContent = this.gameStats.totalQuestions;
        document.getElementById('answered-questions').textContent = this.gameStats.answeredQuestions;
        document.getElementById('average-score').textContent = this.gameStats.averageScore;
        document.getElementById('total-time').textContent = this.gameStats.totalTime;
    }

    closeModal() {
        document.getElementById('stats-modal').style.display = 'none';
    }

    updateDisplay() {
        document.getElementById('questions-asked').textContent = this.questionsAsked;
        document.getElementById('score').textContent = this.score;
        
        // Update progress
        const totalQuestions = this.questions.length;
        const progress = (this.questionsAsked / totalQuestions) * 100;
        document.getElementById('progress-fill').style.width = `${progress}%`;
        document.getElementById('progress-percentage').textContent = Math.round(progress);
    }

    startTimer() {
        setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            document.getElementById('timer').textContent = this.getFormattedTime(elapsed);
        }, 1000);
    }

    getFormattedTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    showMessage(text, type = 'info') {
        // Remove any existing messages first
        const existingMessages = document.querySelectorAll('.notification-message');
        existingMessages.forEach(msg => {
            if (msg.parentNode) {
                msg.parentNode.removeChild(msg);
            }
        });

        // Create a temporary message element
        const message = document.createElement('div');
        message.className = 'notification-message';
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : '#2196F3'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            font-weight: 500;
            max-width: 300px;
            word-wrap: break-word;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(message);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (message.parentNode) {
                        document.body.removeChild(message);
                    }
                }, 300);
            }
        }, 3000);

        // Add click to close functionality
        message.addEventListener('click', () => {
            if (message.parentNode) {
                message.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (message.parentNode) {
                        document.body.removeChild(message);
                    }
                }, 300);
            }
        });
    }

    // Multiplayer Methods
    generateRoomId() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    createRoom() {
        this.roomId = this.generateRoomId();
        this.isHost = true;
        this.isOnline = true;
        
        // Show room info
        document.getElementById('room-id').textContent = this.roomId;
        document.getElementById('room-link').textContent = `${window.location.origin}${window.location.pathname}?room=${this.roomId}`;
        document.getElementById('room-info').style.display = 'block';
        
        // Update URL
        window.history.pushState({}, '', `?room=${this.roomId}`);
        
        this.showMessage(`Room created! Room ID: ${this.roomId}`, 'success');
        this.simulateOnlineConnection();
    }

    showJoinModal() {
        document.getElementById('join-room-modal').style.display = 'block';
    }

    joinRoom() {
        const roomIdInput = document.getElementById('room-id-input').value.trim().toUpperCase();
        
        if (!roomIdInput) {
            this.showMessage('Please enter a room ID!');
            return;
        }
        
        this.roomId = roomIdInput;
        this.isHost = false;
        this.isOnline = true;
        
        // Update URL
        window.history.pushState({}, '', `?room=${this.roomId}`);
        
        this.closeModal();
        this.showMessage(`Joined room: ${this.roomId}`, 'success');
        this.simulateOnlineConnection();
    }

    checkForRoomInURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const roomId = urlParams.get('room');
        
        if (roomId) {
            this.roomId = roomId.toUpperCase();
            this.isHost = false;
            this.isOnline = true;
            this.showMessage(`Joined room: ${this.roomId}`, 'success');
            this.simulateOnlineConnection();
        }
    }

    copyRoomLink() {
        const roomLink = document.getElementById('room-link').textContent;
        navigator.clipboard.writeText(roomLink).then(() => {
            this.showMessage('Link copied!', 'success');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = roomLink;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showMessage('Link copied!', 'success');
        });
    }

    simulateOnlineConnection() {
        // Simulate online connection with localStorage for demo purposes
        // In a real app, you would use WebSocket or Socket.IO
        
        // Store room data
        localStorage.setItem('tyush_game_room', JSON.stringify({
            roomId: this.roomId,
            isHost: this.isHost,
            players: this.players,
            timestamp: Date.now()
        }));
        
        // Simulate receiving messages from other players
        this.startOnlineSync();
    }

    startOnlineSync() {
        // Simulate real-time updates
        setInterval(() => {
            if (this.isOnline) {
                this.syncWithOtherPlayers();
            }
        }, 2000);
    }

    syncWithOtherPlayers() {
        // Simulate receiving data from other players
        const roomData = localStorage.getItem('tyush_game_room');
        if (roomData) {
            const data = JSON.parse(roomData);
            if (data.roomId === this.roomId && !this.isHost) {
                // Simulate receiving updates from host
                this.showMessage('Tyush is playing with you now! 🎉', 'success');
            }
        }
    }

    closeModal() {
        document.getElementById('stats-modal').style.display = 'none';
        document.getElementById('join-room-modal').style.display = 'none';
    }
}

// CSS animations are now defined in style.css

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ConversationGame();
});
