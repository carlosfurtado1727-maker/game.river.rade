/**
 * Megamania Remake - Atari Classic 8-Bit
 * Lógica do Jogo, Renderização de Canvas e Sintetizador de Áudio
 */

// -------------------------------------------------------------
// Configurações Gerais do Jogo
// -------------------------------------------------------------
const CANVAS_WIDTH = 480;
const CANVAS_HEIGHT = 360;
const INITIAL_LIVES = 3;
const INITIAL_ENERGY = 100;
const ENERGY_DECAY_RATE = 2.8; // Energia gasta por segundo (aumenta com o nível)
const PLAYER_SPEED = 240; // Pixels por segundo
const PLAYER_FRICTION = 0.82; // Efeito de deslize sutil
const LASER_SPEED = 380; // Velocidade do tiro (rápida)
const ENEMY_BASE_SPEED_X = 65; // Velocidade horizontal inicial dos inimigos
const ENEMY_BASE_SPEED_Y = 12; // Descida a cada mudança de direção
const ENEMY_FIRE_RATE = 0.008; // Probabilidade de um inimigo atirar por frame

// -------------------------------------------------------------
// Sprites Pixel Art Programáticos (Nave do Jogador e Inimigos)
// Mapeia letras a cores específicas para desenhar bloco por bloco
// -------------------------------------------------------------
const COLORS = {
    '.': null, // Transparente
    'W': '#FFFFFF', // Branco
    'Y': '#FFE600', // Amarelo Atari
    'O': '#FF6A00', // Laranja
    'R': '#FF0055', // Vermelho Neon
    'G': '#00FF66', // Verde Neon
    'B': '#0099FF', // Azul
    'C': '#00FFFF', // Ciano Neon
    'P': '#FF00FF', // Rosa/Magenta Neon
    'M': '#8B5A2B', // Marrom
    'D': '#4A2A0B', // Marrom Escuro
    'S': '#808090', // Cinza Metálico
};

// Nave do Jogador (13x11 pixels)
const PLAYER_SPRITE = [
    "......W......",
    ".....WWW.....",
    ".....WCW.....",
    "....WCCCW....",
    "....BCCCB....",
    "...BBCCCBB...",
    "..BBBCCCBBB..",
    ".YYYYYYYYYYY.",
    "YYYYYYYYYYYYY",
    "YY..Y...Y..YY",
    "Y...........Y"
];

// Nível 1: Hambúrgueres Voadores (14x9 pixels)
const HAMBURGER_SPRITE = [
    "....OOOOOO....",
    "..OOOOOOOOOO..",
    ".OOOOOOOOOOOO.",
    "GGGGGGGGGGGGGG", // Alface
    "YYYYYYYYYYYYYY", // Queijo derretido
    ".DDDDDDDDDDDD.", // Carne
    "..DDDDDDDDDD..",
    "...OOOOOOOO...", // Pão de baixo
    "....OOOOOO...."
];

// Nível 2: Biscoitos/Cookies (11x11 pixels)
const COOKIE_SPRITE = [
    "....YYYY....",
    "..YYYYYYYY..",
    ".YYDYYYDYYY.", // Detalhes em marrom escuro (gotas de chocolate)
    "YYDYYYYYDYYY",
    "YYYYDYYYYYYY",
    "YYDYYYYDYYYY",
    "YYYYYYYYDYYY",
    "YYDYYYYYYYYY",
    ".YYYYDYYYYY.",
    "..YYYYYYYY..",
    "....YYYY...."
];

// Nível 3: Ferros de Passar Roupa (13x10 pixels)
const IRON_SPRITE = [
    "....SSSSSSS..",
    "...S.......S.",
    "..S.........S",
    "SSSSSSSSSSSSS",
    "WWWWWWWWWWWWW",
    "CCCCCCCCCCCCC",
    "CCCCCCCCCCCCC",
    "CCCCCCCCCCCCC",
    "SSSSSSSSSSSSS",
    "WWWWWWWWWWWWW"
];

// Nível 4: Gravatas Borboleta (12x9 pixels)
const BOWTIE_SPRITE = [
    "RRRR....RRRR",
    "RRRRR..RRRRR",
    ".RRRRRWRRRR.",
    "..RRRRWRRR..",
    "...RRWWRR...",
    "..RRRRWRRR..",
    ".RRRRRWRRRR.",
    "RRRRR..RRRRR",
    "RRRR....RRRR"
];

// Nível 5: Diamantes Brilhantes (11x11 pixels)
const DIAMOND_SPRITE = [
    ".....W.....",
    "....CCC....",
    "...CCCCC...",
    "..CCCCCCC..",
    ".CCCCCCCCC.",
    "CCCCCCCCCCC",
    ".CCCCCCCCC.",
    "..CCCCCCC..",
    "...CCCCC...",
    "....CCC....",
    ".....W....."
];

// Nível 6: Aliens Espaciais (12x9 pixels)
const ALIEN_SPRITE = [
    "...P....P...",
    "..P.P..P.P..",
    ".PPPPPPPPPP.",
    "PP.PP..PP.PP",
    "PPPPPPPPPPPP",
    ".PPPPPPPPPP.",
    "..P.PPPP.P..",
    ".P..P..P..P.",
    "P..........P"
];

// Nível 7: Discos Voadores / UFOs (14x7 pixels)
const UFO_SPRITE = [
    "....GGGGGG....",
    "..GGCCCCCCGG..",
    "GGCCWWWWWWCCGG",
    "GGGGGGGGGGGGGG",
    ".YYYYWWWWYYYY.",
    "..YY......YY..",
    "...Y......Y..."
];

// Nível 8: Besouros Espaciais / Insectoids (14x10 pixels)
const INSECTOID_SPRITE = [
    "..R........R..",
    "...R......R...",
    "....YYYYYY....",
    "...YWWWWWWY...",
    "..YYYYYYYYYY..",
    "YYYYYYYYYYYYYY",
    "YY..YYYYYY..YY",
    "Y....YYYY....Y",
    ".....Y..Y.....",
    "....Y....Y...."
];

// Vetor com todos os sprites dos inimigos por nível (1 a 8)
const ENEMY_SPRITES = [
    HAMBURGER_SPRITE,
    COOKIE_SPRITE,
    IRON_SPRITE,
    BOWTIE_SPRITE,
    DIAMOND_SPRITE,
    ALIEN_SPRITE,
    UFO_SPRITE,
    INSECTOID_SPRITE
];

// Cores dos inimigos correspondentes ao nível (para lasers e explosões)
const LEVEL_COLORS = [
    '#FF6A00', // Laranja do Hambúrguer
    '#FFE600', // Amarelo do Cookie
    '#00FFFF', // Ciano do Ferro
    '#FF0055', // Vermelho da Gravata
    '#00FF66', // Verde/Ciano do Diamante
    '#FF00FF', // Rosa/Roxo do Alien 1
    '#00FFCC', // Ciano/Verde do UFO
    '#FF3300'  // Vermelho do Insectoid
];

// -------------------------------------------------------------
// Sintetizador de Áudio (Web Audio API)
// -------------------------------------------------------------
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.lastBeepTime = 0;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    // Som de Laser do Jogador (Pitch sweep descendente rápido - Onda Quadrada)
    playLaser() {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square'; // Timbre clássico 8-bit
        osc.frequency.setValueAtTime(880, this.ctx.currentTime); // Começa alto (A5)
        osc.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.12); // Desce rápido

        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.12);
    }

    // Som de Laser do Inimigo (Mais grave e curto)
    playEnemyLaser() {
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.15);

        gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }

    // Som de Explosão Crushing (Combinação de ruído e tom quadrado modulado aleatoriamente)
    playExplosion() {
        this.init();
        if (!this.ctx) return;

        const duration = 0.28;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // Preenche o buffer com ruído branco
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        // Filtro passa-baixa pesado para dar efeito encorpado "crushing"
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + duration);
        filter.Q.value = 8;

        // Ganho da explosão
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        // Adiciona um tom quadrado tremido para encorpar o som retrô do Atari
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + duration);

        oscGain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        oscGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(oscGain);
        oscGain.connect(gain);

        noise.start();
        osc.start();
        
        noise.stop(this.ctx.currentTime + duration);
        osc.stop(this.ctx.currentTime + duration);
    }

    // Som de Nave do Jogador Explodindo (Dramático, descendente e ruidoso)
    playPlayerExplosion() {
        this.init();
        if (!this.ctx) return;

        const duration = 0.8;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(30, this.ctx.currentTime + duration);

        // Modula a frequência com vibração tremida rápida (Atari style)
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.value = 45; // 45 vibratos por segundo
        lfoGain.gain.value = 60; // Desvio de frequência

        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        lfo.start();
        osc.start();
        
        lfo.stop(this.ctx.currentTime + duration);
        osc.stop(this.ctx.currentTime + duration);
    }

    // Som de Aviso de Energia Baixa (Beep repetitivo)
    playLowEnergyWarning() {
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        if (now - this.lastBeepTime < 0.4) return; // Evita sobreposição de beeps

        this.lastBeepTime = now;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(980, now);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(now + 0.15);
    }

    // Som de Próxima Fase / Regeneração de Combustível (Arpejo vitorioso ascendente)
    playLevelComplete() {
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // Notas do arpejo de dó maior
        
        notes.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, now + (index * 0.08));
            
            gain.gain.setValueAtTime(0.08, now + (index * 0.08));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (index * 0.08) + 0.2);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + (index * 0.08));
            osc.stop(now + (index * 0.08) + 0.2);
        });
    }
}

const sound = new SoundEngine();

// -------------------------------------------------------------
// Estruturas de Dados e Entidades
// -------------------------------------------------------------

// Partícula de explosão pixel art
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1.5; // tamanho do pixel
        this.vx = (Math.random() - 0.5) * 160;
        this.vy = (Math.random() - 0.5) * 160;
        this.color = color;
        this.alpha = 1.0;
        this.decay = Math.random() * 1.5 + 1.2; // taxa de desaparecimento por segundo
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.alpha -= this.decay * dt;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), Math.floor(this.size), Math.floor(this.size));
        ctx.restore();
    }
}

// Estrelas de fundo rolando (Efeito paralaxe espacial retro)
class Star {
    constructor() {
        this.reset(true);
    }

    reset(randomY = false) {
        this.x = Math.random() * CANVAS_WIDTH;
        this.y = randomY ? Math.random() * CANVAS_HEIGHT : 0;
        this.speed = Math.random() * 50 + 20; // velocidade suave
        this.size = Math.random() * 1.2 + 0.5;
        this.color = Math.random() > 0.6 ? '#6d44ff' : '#ffffff'; // Estrelas brancas e roxas
    }

    update(dt) {
        this.y += this.speed * dt;
        if (this.y > CANVAS_HEIGHT) {
            this.reset(false);
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), Math.floor(this.size), Math.floor(this.size));
    }
}

// Projétil (Laser/Míssil) do jogador ou dos inimigos
class Laser {
    constructor(x, y, dy, color = '#FFFFFF', isEnemy = false) {
        this.x = x;
        this.y = y;
        this.width = isEnemy ? 2 : 6; // O míssil do jogador é mais largo
        this.height = isEnemy ? 10 : 14;
        this.dy = dy; // direção/velocidade vertical
        this.color = color;
        this.isEnemy = isEnemy;
    }

    update(dt, playerVx = 0) {
        this.y += this.dy * dt;
        if (!this.isEnemy) {
            // Míssil guiado: acompanha o deslocamento horizontal da nave do jogador
            this.x += playerVx * dt;
        }
    }

    draw(ctx) {
        if (this.isEnemy) {
            ctx.fillStyle = this.color;
            ctx.shadowColor = this.color;
            ctx.shadowBlur = 4; // Brilho neon sutil
            ctx.fillRect(this.x - this.width / 2, this.y, this.width, this.height);
            ctx.shadowBlur = 0; // Reseta sombra
        } else {
            // Desenha um Míssil Retrô Estilizado com Rastro de Fogo
            ctx.save();
            const w = this.width;
            const h = this.height;
            const x = this.x - w / 2;
            const y = this.y;

            // Corpo do míssil (Branco/Prata)
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(x + 1.5, y + 3, w - 3, h - 7);

            // Bico e Aletas (Vermelho neon)
            ctx.fillStyle = '#FF0055';
            ctx.fillRect(x + 2, y, w - 4, 3); // Bico
            ctx.fillRect(x, y + h - 5, 1.5, 3); // Aleta esquerda
            ctx.fillRect(x + w - 1.5, y + h - 5, 1.5, 3); // Aleta direita

            // Fogo da propulsão oscilante (Laranja/Amarelo)
            if (Math.random() > 0.4) {
                ctx.fillStyle = '#FFE600';
                ctx.fillRect(x + 2, y + h - 4, w - 4, 4);
            } else {
                ctx.fillStyle = '#FF6A00';
                ctx.fillRect(x + 2.5, y + h - 4, w - 5, 3);
            }
            ctx.restore();
        }
    }

    // Retorna a caixa de colisão
    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}


// Jogador (Nave)
class Player {
    constructor() {
        this.width = 26; // Tamanho desenhado na tela
        this.height = 22;
        this.reset();
    }

    reset() {
        this.x = CANVAS_WIDTH / 2 - this.width / 2;
        this.y = CANVAS_HEIGHT - 38; // Posição fixa inferior
        this.vx = 0; // Velocidade horizontal atual
        this.active = true;
    }

    update(dt, keys, touchDir) {
        if (!this.active) return;

        // Leitura de Entrada (Teclado + Touch Mobile)
        let moveInput = 0;
        if (keys['ArrowLeft'] || keys['KeyA'] || keys['a']) {
            moveInput = -1;
        } else if (keys['ArrowRight'] || keys['KeyD'] || keys['d']) {
            moveInput = 1;
        } else if (touchDir !== 0) {
            moveInput = touchDir; // Direcionais mobile
        }

        // Aplica aceleração
        if (moveInput !== 0) {
            this.vx = moveInput * PLAYER_SPEED;
        } else {
            // Fricção de parada suave
            this.vx *= PLAYER_FRICTION;
            if (Math.abs(this.vx) < 5) this.vx = 0;
        }

        // Move e mantem nos limites da tela
        this.x += this.vx * dt;
        if (this.x < 4) {
            this.x = 4;
            this.vx = 0;
        }
        if (this.x > CANVAS_WIDTH - this.width - 4) {
            this.x = CANVAS_WIDTH - this.width - 4;
            this.vx = 0;
        }
    }

    draw(ctx) {
        if (!this.active) return;
        drawPixelArt(ctx, PLAYER_SPRITE, this.x, this.y, this.width, this.height);
    }

    getBounds() {
        // Tolerância de 15% nas bordas para jogabilidade arcade justa e agradável
        const tolX = this.width * 0.15;
        const tolY = this.height * 0.15;
        return {
            x: this.x + tolX,
            y: this.y + tolY,
            width: this.width - (tolX * 2),
            height: this.height - (tolY * 2)
        };
    }
}

// Inimigo
class Enemy {
    constructor(x, y, gridX, gridY, levelIndex, scaleSpeed) {
        this.gridX = gridX;
        this.gridY = gridY;
        this.levelIndex = levelIndex;
        
        // Define o sprite e cores com base no nível atual (loop de 8 níveis)
        const spriteId = (levelIndex - 1) % 8;
        this.sprite = ENEMY_SPRITES[spriteId];
        
        // Dimensões do inimigo na tela
        this.width = 24;
        this.height = 18;
        
        this.x = x;
        this.y = y;
        
        this.baseColor = LEVEL_COLORS[spriteId];
        
        // Configuração de movimento (zigue-zague)
        this.speedX = ENEMY_BASE_SPEED_X * scaleSpeed;
        this.dirX = (gridY % 2 === 0) ? 1 : -1; // Direções alternadas por fileira inicial
        
        this.active = true;
    }

    update(dt, levelSpeedFactor) {
        if (!this.active) return;
        
        // Movimento horizontal individual da fileira/inimigo
        this.x += this.speedX * this.dirX * dt;
        
        // Quando bate nas bordas do canvas de jogo, desce um pouco e inverte a direção
        if (this.x <= 8) {
            this.x = 8;
            this.dirX = 1;
            this.y += ENEMY_BASE_SPEED_Y;
        } else if (this.x >= CANVAS_WIDTH - this.width - 8) {
            this.x = CANVAS_WIDTH - this.width - 8;
            this.dirX = -1;
            this.y += ENEMY_BASE_SPEED_Y;
        }
    }

    draw(ctx) {
        if (!this.active) return;
        drawPixelArt(ctx, this.sprite, this.x, this.y, this.width, this.height);
    }

    getBounds() {
        // Reduz levemente a hitbox para evitar colisões indesejadas
        const tolX = this.width * 0.1;
        const tolY = this.height * 0.1;
        return {
            x: this.x + tolX,
            y: this.y + tolY,
            width: this.width - (tolX * 2),
            height: this.height - (tolY * 2)
        };
    }
}

// Helper para renderizar matrizes pixel art no canvas de forma limpa e otimizada
function drawPixelArt(ctx, spriteMatrix, startX, startY, drawWidth, drawHeight) {
    const rows = spriteMatrix.length;
    const cols = spriteMatrix[0].length;
    const pixelWidth = drawWidth / cols;
    const pixelHeight = drawHeight / rows;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const char = spriteMatrix[r][c];
            const color = COLORS[char];
            if (color) {
                ctx.fillStyle = color;
                ctx.fillRect(
                    Math.floor(startX + c * pixelWidth),
                    Math.floor(startY + r * pixelHeight),
                    Math.ceil(pixelWidth),
                    Math.ceil(pixelHeight)
                );
            }
        }
    }
}

// -------------------------------------------------------------
// Gerenciador do Jogo (Game Engine)
// -------------------------------------------------------------
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Desabilita suavização para manter a arte pixelada nítida
        this.ctx.imageSmoothingEnabled = false;
        
        this.state = 'MENU';
        this.score = 0;
        this.highScore = localStorage.getItem('megamania_highscore') || 0;
        this.lives = INITIAL_LIVES;
        this.energy = INITIAL_ENERGY;
        this.level = 1;
        
        this.player = new Player();
        this.enemies = [];
        this.playerLasers = [];
        this.enemyLasers = [];
        this.particles = [];
        this.stars = [];
        
        // Inicializa estrelas
        for (let i = 0; i < 40; i++) {
            this.stars.push(new Star());
        }

        // Estado das teclas pressionadas
        this.keys = {};
        
        // Direção de toque mobile: -1 (esquerda), 1 (direita), 0 (parado)
        this.touchDir = 0;
        
        this.lastTime = 0;
        this.introTimer = 0; // Timer para tela de "Level Intro"
        
        this.setupEventListeners();
    }

    // Configura cliques e toques
    setupEventListeners() {
        // Teclado
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Atalho de tiro por teclado
            if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
                e.preventDefault(); // Impede scroll de tela
                if (this.state === 'PLAYING') {
                    this.firePlayerLaser();
                }
            }
            
            // Enter reinicia/inicia nos menus
            if (e.code === 'Enter') {
                this.handleMenuAction();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Controles HTML Overlays
        document.getElementById('start-btn').addEventListener('click', () => {
            sound.init();
            this.startGame();
        });
        document.getElementById('restart-btn').addEventListener('click', () => {
            sound.init();
            this.startGame();
        });
        document.getElementById('victory-btn').addEventListener('click', () => {
            sound.init();
            this.startGame();
        });

        // Controles Mobile Virtuais (Tratamento preciso de múltiplos toques sem lag)
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnFire = document.getElementById('btn-fire');

        const setTouchDir = (dir) => {
            this.touchDir = dir;
        };

        // Esquerda
        btnLeft.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setTouchDir(-1);
        }, { passive: false });
        
        btnLeft.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (this.touchDir === -1) setTouchDir(0);
        }, { passive: false });

        // Direita
        btnRight.addEventListener('touchstart', (e) => {
            e.preventDefault();
            setTouchDir(1);
        }, { passive: false });
        
        btnRight.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (this.touchDir === 1) setTouchDir(0);
        }, { passive: false });

        // Botão de Tiro
        btnFire.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.state === 'PLAYING') {
                this.firePlayerLaser();
            }
        }, { passive: false });

        // Prevenção extra de menus contextuais em toques longos no mobile
        window.addEventListener('contextmenu', (e) => {
            if (e.target.closest('.control-btn') || e.target.closest('#gameCanvas')) {
                e.preventDefault();
            }
        });
    }

    handleMenuAction() {
        if (this.state === 'MENU') {
            this.startGame();
        } else if (this.state === 'GAME_OVER' || this.state === 'VICTORY') {
            this.startGame();
        }
    }

    startGame() {
        sound.init();
        this.score = 0;
        this.lives = INITIAL_LIVES;
        this.level = 1;
        this.energy = INITIAL_ENERGY;
        this.playerLasers = [];
        this.enemyLasers = [];
        this.particles = [];
        
        this.hideAllOverlays();
        this.startLevelIntro();
    }

    // Inicia transição animada de introdução de nível
    startLevelIntro() {
        this.state = 'LEVEL_INTRO';
        this.introTimer = 2.0; // 2 segundos piscando o nível
        this.energy = INITIAL_ENERGY; // Enche a energia ao mudar de fase
        this.player.reset();
        this.playerLasers = [];
        this.enemyLasers = [];
        this.generateEnemies();
        
        // Led P1 pisca verde indicando jogo rodando
        document.querySelector('.led-light').classList.add('active');
    }

    hideAllOverlays() {
        document.getElementById('start-screen').classList.remove('active');
        document.getElementById('game-over-screen').classList.remove('active');
        document.getElementById('victory-screen').classList.remove('active');
    }

    // Cria os inimigos em fileiras organizadas baseadas no nível atual
    generateEnemies() {
        this.enemies = [];
        // Define o número de inimigos. Exemplo: 3 fileiras de 6 inimigos
        const cols = 6;
        const rows = 3;
        const startX = 60;
        const startY = 50;
        const spacingX = 60;
        const spacingY = 32;

        // Fator multiplicador de velocidade que aumenta com o nível vencido (+20% a cada fase)
        const scaleSpeed = 1.0 + (this.level - 1) * 0.20;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const x = startX + c * spacingX;
                const y = startY + r * spacingY;
                this.enemies.push(new Enemy(x, y, c, r, this.level, scaleSpeed));
            }
        }
    }

    // Dispara projétil rápido do jogador (limite de 3 na tela)
    firePlayerLaser() {
        if (this.playerLasers.length >= 3 || !this.player.active) return;
        
        const laserX = this.player.x + this.player.width / 2;
        const laserY = this.player.y - 8;
        
        // Cria laser amarelo vibrante rápido (subindo, valor negativo)
        this.playerLasers.push(new Laser(laserX, laserY, -LASER_SPEED, '#FFE600', false));
        
        sound.playLaser();
    }

    // Inimigo dispara projétil lento
    fireEnemyLaser(enemy) {
        const laserX = enemy.x + enemy.width / 2;
        const laserY = enemy.y + enemy.height;
        
        // Laser da cor característica do nível descendo devagar
        this.enemyLasers.push(new Laser(laserX, laserY, 180, enemy.baseColor, true));
        
        sound.playEnemyLaser();
    }

    // Reduz vida ao perder por colisão ou energia esgotada
    loseLife() {
        this.lives--;
        this.player.active = false;
        
        // Efeito de explosão na nave do jogador
        this.spawnExplosionParticles(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2, '#FFFFFF', 40);
        sound.playPlayerExplosion();

        // Aguarda 1.8 segundos e reseta ou encerra jogo
        setTimeout(() => {
            if (this.lives <= 0) {
                this.gameOver();
            } else {
                this.energy = INITIAL_ENERGY; // renova a barra
                this.player.reset();
                this.playerLasers = [];
                this.enemyLasers = [];
            }
        }, 1800);
    }

    gameOver() {
        this.state = 'GAME_OVER';
        
        // Atualiza pontuação e recordes
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('megamania_highscore', this.highScore);
        }

        document.getElementById('final-score').innerText = String(this.score).padStart(5, '0');
        document.getElementById('final-level').innerText = this.level;
        document.getElementById('game-over-screen').classList.add('active');
        
        document.querySelector('.led-light').classList.remove('active');
    }

    victory() {
        this.state = 'VICTORY';
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('megamania_highscore', this.highScore);
        }

        document.getElementById('victory-score').innerText = String(this.score).padStart(5, '0');
        document.getElementById('victory-screen').classList.add('active');
        sound.playLevelComplete();
    }

    // Cria partículas pixel art brilhantes que se espalham
    spawnExplosionParticles(x, y, color, count = 15) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    // -------------------------------------------------------------
    // Loop Principal e Atualização da Lógica Física
    // -------------------------------------------------------------
    update(dt) {
        // Estrelas de fundo sempre atualizam, dando dinamismo aos menus também
        this.stars.forEach(star => star.update(dt));

        if (this.state === 'LEVEL_INTRO') {
            this.introTimer -= dt;
            if (this.introTimer <= 0) {
                this.state = 'PLAYING';
            }
            return;
        }

        if (this.state !== 'PLAYING') return;

        // 1. Atualiza Nave do Jogador
        this.player.update(dt, this.keys, this.touchDir);

        // 2. Decrementa Barra de Energia gradualmente
        if (this.player.active) {
            // A taxa de decaimento aumenta sutilmente a cada nível
            const decay = ENERGY_DECAY_RATE * (1.0 + (this.level - 1) * 0.15);
            this.energy -= decay * dt;

            // Alerta sonoro de energia baixa (abaixo de 30%)
            if (this.energy < 30 && this.energy > 0) {
                sound.playLowEnergyWarning();
            }

            if (this.energy <= 0) {
                this.energy = 0;
                this.loseLife();
            }
        }

        // 3. Atualiza Projéteis do Jogador
        for (let i = this.playerLasers.length - 1; i >= 0; i--) {
            const laser = this.playerLasers[i];
            laser.update(dt, this.player.vx);
            // Remove se saiu da tela
            if (laser.y < 0) {
                this.playerLasers.splice(i, 1);
            }
        }

        // 4. Atualiza Projéteis dos Inimigos
        for (let i = this.enemyLasers.length - 1; i >= 0; i--) {
            const laser = this.enemyLasers[i];
            laser.update(dt);
            // Remove se saiu da tela inferior
            if (laser.y > CANVAS_HEIGHT) {
                this.enemyLasers.splice(i, 1);
            }
        }

        // 5. Atualiza Partículas
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update(dt);
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // 6. Atualiza Inimigos e Disparos
        let hasActiveEnemies = false;
        
        // Verifica velocidade de animação com base no nível
        const levelSpeedFactor = 1.0 + (this.level - 1) * 0.15;

        this.enemies.forEach(enemy => {
            if (!enemy.active) return;
            hasActiveEnemies = true;

            enemy.update(dt, levelSpeedFactor);

            // Se o inimigo encostar no jogador, destrói a nave imediatamente
            if (this.player.active && checkCollision(enemy.getBounds(), this.player.getBounds())) {
                enemy.active = false;
                this.loseLife();
            }

            // Inimigos disparam aleatoriamente
            if (Math.random() < ENEMY_FIRE_RATE * levelSpeedFactor && this.enemyLasers.length < 4) {
                // Apenas os inimigos inferiores de cada coluna disparam na lógica original,
                // mas atirar devagar de qualquer um de forma balanceada é ideal.
                this.fireEnemyLaser(enemy);
            }
        });

        // Se limpou todos os inimigos da fase
        if (!hasActiveEnemies && this.player.active) {
            this.levelComplete();
            return;
        }

        // 7. Detecção de Colisão: Lasers do Jogador vs Inimigos
        for (let l = this.playerLasers.length - 1; l >= 0; l--) {
            const laser = this.playerLasers[l];
            for (let e = 0; e < this.enemies.length; e++) {
                const enemy = this.enemies[e];
                if (enemy.active && checkCollision(laser.getBounds(), enemy.getBounds())) {
                    // Explode o inimigo
                    enemy.active = false;
                    this.playerLasers.splice(l, 1);
                    
                    // Ganha pontos (cada nível dá mais pontos)
                    this.score += 50 * this.level;
                    
                    this.spawnExplosionParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.baseColor, 18);
                    sound.playExplosion();
                    break;
                }
            }
        }

        // 8. Detecção de Colisão: Lasers do Inimigo vs Jogador
        if (this.player.active) {
            for (let l = this.enemyLasers.length - 1; l >= 0; l--) {
                const laser = this.enemyLasers[l];
                if (checkCollision(laser.getBounds(), this.player.getBounds())) {
                    this.enemyLasers.splice(l, 1);
                    this.loseLife();
                    break;
                }
            }
        }
    }

    // Avança para o próximo nível e renova a barra
    levelComplete() {
        this.level++;
        sound.playLevelComplete();
        
        // Limite padrão de 8 níveis para o layout original + Aliens + Novas naves
        // Se passar do nível 8, continua de forma progressiva com Hambúrgueres mais rápidos (dificuldade infinita)
        if (this.level > 8) {
            // Opcional: mostrar vitória após fechar o loop do Atari ou continuar infinitamente.
            // Para arcade real, o loop continua subindo a velocidade. Vamos continuar o loop!
        }

        this.startLevelIntro();
    }

    // -------------------------------------------------------------
    // Renderização Gráfica (Desenho na Tela)
    // -------------------------------------------------------------
    draw() {
        // Limpa a tela com fundo preto sólido de alta resolução
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // 1. Desenha Estrelas
        this.stars.forEach(star => star.draw(this.ctx));

        // 2. Desenha Partículas
        this.particles.forEach(p => p.draw(this.ctx));

        // 3. Desenha Inimigos
        this.enemies.forEach(enemy => enemy.draw(this.ctx));

        // 4. Desenha Projéteis
        this.playerLasers.forEach(laser => laser.draw(this.ctx));
        this.enemyLasers.forEach(laser => laser.draw(this.ctx));

        // 5. Desenha Jogador
        this.player.draw(this.ctx);

        // 6. Desenha HUD do Jogo (Score, Nível, Vidas e Barra de Energia)
        this.drawHUD();

        // 7. Desenha overlay especial piscando para Introdução de Nível
        if (this.state === 'LEVEL_INTRO') {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            this.ctx.font = '14px "Press Start 2P"';
            this.ctx.textAlign = 'center';
            this.ctx.fillStyle = LEVEL_COLORS[(this.level - 1) % 8];
            
            // Efeito piscante
            if (Math.floor(Date.now() / 200) % 2 === 0) {
                const levelName = ['HAMBURGERS', 'COOKIES', 'IRONS', 'BOWTIES', 'DIAMONDS', 'ALIENS', 'UFOS', 'INSECTOIDS'];
                const currentName = levelName[(this.level - 1) % 8] || 'MEGAMANIA';
                this.ctx.fillText(`LEVEL ${this.level}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
                this.ctx.font = '9px "Press Start 2P"';
                this.ctx.fillText(currentName, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
            }
        }
    }

    drawHUD() {
        this.ctx.save();
        
        // Fonte 8-bit padrão
        this.ctx.font = '8px "Press Start 2P"';
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.textAlign = 'left';

        // 1. PONTUAÇÃO (Score) no topo esquerdo
        const formattedScore = String(this.score).padStart(5, '0');
        this.ctx.fillText(`SCORE:${formattedScore}`, 12, 18);

        // 2. RECORD (High Score) no topo central
        const formattedHighScore = String(this.highScore).padStart(5, '0');
        this.ctx.textAlign = 'center';
        this.ctx.fillStyle = '#6d44ff'; // Roxo neon arcade para destacar
        this.ctx.fillText(`HI-SCORE:${formattedHighScore}`, CANVAS_WIDTH / 2, 18);

        // 3. FASE ATUAL no topo direito
        this.ctx.textAlign = 'right';
        this.ctx.fillStyle = '#00FFFF'; // Ciano neon
        this.ctx.fillText(`LVL:${this.level}`, CANVAS_WIDTH - 12, 18);

        // 4. VIDAS (Desenhadas como naves miniaturas ou corações na base)
        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#00FF66'; // Verde neon
        this.ctx.fillText('LIVES:', 12, CANVAS_HEIGHT - 12);
        
        // Desenha pequenas naves para representar vidas
        for (let i = 0; i < this.lives - 1; i++) {
            const lifeX = 64 + i * 16;
            const lifeY = CANVAS_HEIGHT - 19;
            drawPixelArt(this.ctx, PLAYER_SPRITE, lifeX, lifeY, 12, 10);
        }

        // 5. BARRA DE ENERGIA / COMBUSTÍVEL na parte inferior direita (estilo clássico Megamania)
        const barWidth = 120;
        const barHeight = 6;
        const barX = CANVAS_WIDTH - barWidth - 12;
        const barY = CANVAS_HEIGHT - 17;

        // Texto "ENERGY"
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '7px "Press Start 2P"';
        this.ctx.textAlign = 'right';
        this.ctx.fillText('ENERGY:', barX - 6, barY + 6);

        // Moldura da barra
        this.ctx.strokeStyle = '#333344';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Cor da barra baseada na energia restante
        let energyColor = '#00FF66'; // Verde
        if (this.energy < 35) {
            energyColor = '#FF0055'; // Vermelho
        } else if (this.energy < 65) {
            energyColor = '#FFE600'; // Amarelo
        }

        // Desenha o preenchimento proporcional à energia
        const fillWidth = (this.energy / 100) * barWidth;
        this.ctx.fillStyle = energyColor;
        this.ctx.fillRect(barX + 1, barY + 1, Math.max(0, fillWidth - 2), barHeight - 2);

        this.ctx.restore();
    }
}

// -------------------------------------------------------------
// Helpers de colisão AABB
// -------------------------------------------------------------
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// -------------------------------------------------------------
// Inicialização do Game Loop
// -------------------------------------------------------------
let game;

window.addEventListener('load', () => {
    game = new Game();

    let lastTime = performance.now();

    function gameLoop(currentTime) {
        // Calcula delta time (dt) em segundos
        let dt = (currentTime - lastTime) / 1000;
        
        // Evita saltos gigantes de frame ao trocar de abas (limite máximo de 0.1s por frame)
        if (dt > 0.1) dt = 0.1;
        
        lastTime = currentTime;

        // Atualiza e desenha
        game.update(dt);
        game.draw();

        requestAnimationFrame(gameLoop);
    }

    requestAnimationFrame(gameLoop);
});
