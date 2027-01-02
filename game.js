// S카드 — 멜리스 솔리테어 (규칙 + 화면). 소리 audio.js · 지역 그림 scene.js · 순위 rank.js
(() => {
  const SUITS = ["H", "D", "S", "C"];
  const SUIT_SYMBOL = { H: "♥", D: "♦", S: "♠", C: "♣" };
  const SUIT_COLOR = { H: "red", D: "red", S: "black", C: "black" };
  const RANK_LABEL = { 1: "A", 11: "J", 12: "Q", 13: "K" };
  const RARITY_KR = { common: "일반", rare: "희귀", legendary: "전설" };
  const SAVE_KEY = "melis_scard_save_v1";

  // Melis Continent Royal Court portraits (from games/aether)
  const ROYAL_PORTRAITS = {
    H: {
      11: { img: "leon.webp", title: "기사단장 레온하르트" },
      12: { img: "serafina.webp", title: "대사제 세라피나" },
      13: { img: "king.webp", title: "대왕 발렌티누스 3세" }
    },
    D: {
      11: { img: "pinkle.webp", title: "수석 발명가 핑클" },
      12: { img: "nerissa.webp", title: "진주 여왕 네리사" },
      13: { img: "thorin.webp", title: "장인 왕 토린" }
    },
    S: {
      11: { img: "villain_acheron_post.webp", title: "수석 기록관 아케론" },
      12: { img: "villain_morgan.webp", title: "잿빛 왕 모르간" },
      13: { img: "karon.webp", title: "망령 군주 카론" }
    },
    C: {
      11: { img: "voltz.webp", title: "번개 주술사 볼트" },
      12: { img: "silvania.webp", title: "여왕 실바니아" },
      13: { img: "barkas.webp", title: "대족장 바르카스" }
    }
  };

  // Relics with rarity tiers & Melis Continent lore
  const RELIC_POOL = [
    { id: "flame_ruby", name: "화염 루비", icon: "💎", cost: 14, rarity: "common", desc: "붉은 카드(♥♦)가 점수를 낼 때 +15점", type: "유물" },
    { id: "obsidian_rune", name: "흑요석 룬", icon: "🪨", cost: 15, rarity: "common", desc: "검은 카드(♠♣)가 점수를 낼 때 +15점", type: "유물" },
    { id: "merchant_ring", name: "상인의 반지", icon: "💍", cost: 15, rarity: "common", desc: "라운드를 통과할 때 금화 8개 더", type: "유물" },
    { id: "amber_dice", name: "호박색 주사위", icon: "🎲", cost: 14, rarity: "common", desc: "상점마다 첫 새 물건 보기 무료, 모든 카드 +10점", type: "유물" },
    { id: "velvet_glove", name: "벨벳 장갑", icon: "🧤", cost: 14, rarity: "common", desc: "덱에서 뽑은 카드를 놓을 때 +16점", type: "유물" },
    { id: "luna_bell", name: "달빛의 종", icon: "🔔", cost: 15, rarity: "common", desc: "짝수 카드(Q 포함) +13점", type: "유물" },
    { id: "sol_medal", name: "태양의 훈장", icon: "🏅", cost: 15, rarity: "common", desc: "홀수 카드(A, J, K 포함) +13점", type: "유물" },
    { id: "astral_quill", name: "점성술사의 깃펜", icon: "🪶", cost: 17, rarity: "rare", desc: "뒷면 카드를 뒤집을 때 +30점", type: "유물" },
    { id: "star_compass", name: "별의 나침반", icon: "🧭", cost: 17, rarity: "rare", desc: "문양 칸에 올리는 점수 ×1.5", type: "유물" },
    { id: "clockwork_gear", name: "시계 거인의 톱니", icon: "⚙️", cost: 18, rarity: "rare", desc: "두 장 이상 함께 옮겨 점수를 낼 때 +24점", type: "유물" },
    { id: "combo_hourglass", name: "황금 모래시계", icon: "⏳", cost: 18, rarity: "rare", desc: "콤보가 한 번에 0.3 더 오름", type: "유물" },
    { id: "growing_seed", name: "은빛 숲의 씨앗", icon: "🌱", cost: 17, rarity: "rare", desc: "라운드를 통과할 때마다 모든 카드 점수가 5점씩 자람", type: "유물" },
    { id: "morgan_chalice", name: "모르간의 성배", icon: "🍷", cost: 16, rarity: "rare", desc: "♥ 카드 +20점", type: "유물" },
    { id: "diamond_lens", name: "네리사의 진주경", icon: "🔍", cost: 16, rarity: "rare", desc: "♦ 카드 +20점", type: "유물" },
    { id: "acheron_fang", name: "아케론의 송곳니", icon: "🗡️", cost: 16, rarity: "rare", desc: "♠ 카드 +20점", type: "유물" },
    { id: "club_hammer", name: "모르그의 흑철망치", icon: "🔨", cost: 16, rarity: "rare", desc: "♣ 카드 +20점", type: "유물" },
    { id: "ace_on_ace", name: "쌍둥이 인장", icon: "✨", cost: 18, rarity: "rare", desc: "줄에서 A 위에 A를 놓을 수 있음", type: "특수" },
    { id: "royal_seal", name: "발렌티누스의 국새", icon: "👑", cost: 20, rarity: "legendary", desc: "J, Q, K 카드 +28점", type: "유물" },
    { id: "phoenix_ash", name: "잿불 불사조의 깃", icon: "🔥", cost: 21, rarity: "legendary", desc: "7 이하 카드 +22점", type: "유물" },
    { id: "omega_core", name: "오메가의 노심", icon: "⚛️", cost: 22, rarity: "legendary", desc: "문양 칸에 올릴 때 금화 2개 더", type: "유물" },
    { id: "king_anywhere", name: "하늘길 자유열쇠", icon: "🗝️", cost: 21, rarity: "legendary", desc: "빈 줄에 아무 카드나 놓을 수 있음", type: "특수" },
    { id: "same_color_ok", name: "혼돈의 지맥매듭", icon: "🌀", cost: 23, rarity: "legendary", desc: "같은 색 카드 위에도 놓을 수 있음", type: "특수" },
    { id: "echo_mirror", name: "거울 호수의 메아리", icon: "🪞", cost: 25, rarity: "legendary", desc: "모든 카드 점수 ×2", type: "특수" }
  ];

  const POTION_POOL = [
    { id: "color_flip", name: "반전 비약", icon: "🧪", cost: 8, instant: false, desc: "고른 카드를 ♥와 ♠ 사이로 바꿈", type: "물약" },
    { id: "suit_cycle", name: "문양 변환서", icon: "🃏", cost: 7, instant: false, desc: "고른 카드의 문양을 ♥ ♦ ♠ ♣ 차례로 하나 넘김", type: "물약" },
    { id: "rank_up", name: "성장 엘릭서", icon: "⚗️", cost: 9, instant: false, desc: "고른 카드의 수를 1 올림 (K는 A로)", type: "물약" },
    { id: "deck_shuffle", name: "바람의 주문서", icon: "📜", cost: 6, instant: true, desc: "남은 덱을 다시 섞음. 심연석 수호자 앞에서는 다시 뽑기 1번 추가", type: "주문" },
    { id: "gold_transmute", name: "연금 금화병", icon: "🏺", cost: 6, instant: true, desc: "바로 금화 12개를 얻음", type: "물약" },
    { id: "enchant_foil", name: "별빛 인챈트", icon: "🌟", cost: 11, instant: false, desc: "고른 카드의 기본 점수가 원정 내내 ×2. 유물 점수는 따로 더함", type: "강화" },
    { id: "enchant_gold", name: "황금 인장서", icon: "💰", cost: 10, instant: false, desc: "고른 카드가 점수를 낼 때마다 금화 2개", type: "강화" },
    { id: "enchant_chain", name: "연쇄의 룬석", icon: "🔥", cost: 11, instant: false, desc: "고른 카드의 기본 점수 ×1.6, 점수를 낼 때 게이지 20% 더", type: "강화" },
    { id: "omni_wing", name: "천공의 날개", icon: "🪽", cost: 8, instant: true, desc: "다음 한 번은 아무 줄에나 놓을 수 있음", type: "주문" }
  ];

  const SYNERGY_DEFS = [
    {
      id: "four_gods",
      name: "네 문양 공명",
      members: ["morgan_chalice", "diamond_lens", "acheron_fang", "club_hammer"],
      min: 2,
      desc: "문양 유물 2개부터 모든 카드 +18점, 4개를 모으면 점수 ×1.45"
    },
    {
      id: "sun_moon",
      name: "일월의 균형",
      members: ["luna_bell", "sol_medal"],
      min: 2,
      desc: "달빛의 종과 태양의 훈장: 모든 카드 +20점, 점수를 낼 때 금화 1개"
    },
    {
      id: "twilight",
      name: "황혼의 조화",
      members: ["flame_ruby", "obsidian_rune"],
      min: 2,
      desc: "화염 루비와 흑요석 룬: 모든 카드 +18점, 콤보가 0.2 더 오름"
    },
    {
      id: "rule_breaker",
      name: "차원 왜곡",
      members: ["same_color_ok", "ace_on_ace", "king_anywhere"],
      min: 2,
      desc: "규칙을 바꾸는 유물 2개부터 점수 ×1.35"
    }
  ];

  const ACHIEVEMENTS = [
    { id: "first_boss", icon: "⚔️", name: "초보 토벌자", desc: "보스를 처음 이기기" },
    { id: "combo_max", icon: "🔥", name: "질풍의 손놀림", desc: "콤보 x5.0 달성" },
    { id: "big_hit", icon: "💥", name: "일격필살", desc: "한 번에 250점 이상 얻기" },
    { id: "synergy_on", icon: "✨", name: "지맥 공명사", desc: "유물 공명 일으키기" },
    { id: "ult_cast", icon: "⚡", name: "각성한 영웅", desc: "필살기 쓰기" },
    { id: "chain_breaker", icon: "⛓️", name: "사슬 파괴자", desc: "보스의 사슬 풀기" },
    { id: "campaign_win", icon: "👑", name: "멜리스의 구원자", desc: "9라운드에서 말라카르 이기기" },
    { id: "endless_12", icon: "🌌", name: "무한 방랑자", desc: "무한의 지맥 12라운드 도달" }
  ];

  const MELIS_EVENTS = [
    {
      id: "thorin_forge",
      name: "장인 왕 토린의 모루",
      portrait: "thorin.webp",
      story: "강철 심장 성채의 뜨거운 화로 앞에서 장인 왕 토린이 망치를 들어 올립니다. \"자네의 카드에서 묵직한 잠재력이 느껴지는군. 모루 위에 올려보겠나?\"",
      choices: [
        {
          title: "⚒️ 별빛 단조 (금화 8)",
          desc: "덱에서 무작위 2장의 기본 점수가 원정 내내 ×2가 됩니다.",
          canPick: (s) => s.coins >= 8,
          apply: (s, rng) => {
            s.coins -= 8;
            const pool = s.masterDeck.filter((c) => !c.enchant);
            shuffleWithRng(pool.length ? pool : [...s.masterDeck], rng).slice(0, 2).forEach((c) => { c.enchant = "foil"; });
            return "카드 두 장이 별빛(×2)으로 강화되었습니다";
          }
        },
        {
          title: "🔥 덱 다듬기",
          desc: "덱에서 2~5 카드를 두 장까지 없앱니다.",
          canPick: () => true,
          apply: (s, rng) => {
            if (s.masterDeck.length < 30) { // 일곱 줄을 펴려면 28장이 있어야 함
              s.coins += 8;
              return "덱이 이미 얇아 금화 8개를 받았습니다";
            }
            const lows = s.masterDeck.filter((c) => c.rank >= 2 && c.rank <= 5 && !c.enchant);
            const rem = new Set(shuffleWithRng(lows, rng).slice(0, 2).map((c) => c.id));
            s.masterDeck = s.masterDeck.filter((c) => !rem.has(c.id));
            return `낮은 숫자 카드 ${rem.size}장을 제련해 덱을 압축했습니다!`;
          }
        }
      ]
    },
    {
      id: "silvania_tree",
      name: "여왕 실바니아의 은빛 숲",
      portrait: "silvania.webp",
      story: "은빛 잎사귀가 흩날리는 성소에서 여왕 실바니아가 미소 짓습니다. \"은빛 숲이 그대의 여정에 축복을 속삭이고 있어요.\"",
      choices: [
        {
          title: "🌿 은빛 숲의 가호",
          desc: "원정 내내 모든 카드 +8점.",
          canPick: () => true,
          apply: (s) => {
            s.blessingBonus += 8;
            return "원정 내내 모든 카드가 8점을 더 냅니다";
          }
        },
        {
          title: "💧 정령의 이슬",
          desc: "필살기 게이지가 가득 차고 물약 하나를 얻습니다.",
          canPick: () => true,
          apply: (s, rng) => {
            s.ultCharge = 100;
            const gift = { ...POTION_POOL[Math.floor(rng() * POTION_POOL.length)] };
            discover(gift.id);
            s.potions.push(gift);
            return `필살기 100% 완충 & [${gift.name}] 획득!`;
          }
        }
      ]
    },
    {
      id: "voltz_spark",
      name: "번개 주술사 볼트의 실험실",
      portrait: "voltz.webp",
      story: "황동 고글을 쓴 볼트가 피뢰침을 흔듭니다! \"번개는 내 친구야! 찌릿한 백만 볼트 도박에 동참해 볼래?\"",
      choices: [
        {
          title: "⚡ 번개에 맡기기",
          desc: "절반 남짓한 확률(55%)로 희귀나 전설 유물을 얻습니다. 실패하면 금화 5개를 잃고 연쇄의 룬석을 얻습니다. 빈 유물 칸이 있어야 합니다.",
          canPick: (s) => s.relics.length < s.maxRelics,
          apply: (s, rng) => {
            const avail = RELIC_POOL.filter((r) => !hasRelic(r.id) && (r.rarity === "rare" || r.rarity === "legendary"));
            if (rng() < 0.55 && avail.length && s.relics.length < s.maxRelics) {
              const won = { ...avail[Math.floor(rng() * avail.length)] };
              discover(won.id);
              s.relics.push(won);
              return `대성공! [${won.icon} ${won.name}] 유물을 무료로 획득했습니다!`;
            }
            s.coins = Math.max(0, s.coins - 5);
            const rune = { ...POTION_POOL.find((p) => p.id === "enchant_chain") };
            discover(rune.id);
            s.potions.push(rune);
            return "실패했습니다. 금화 5개를 잃고 연쇄의 룬석을 얻었습니다";
          }
        },
        {
          title: "🔋 안전한 축전",
          desc: "금화 10개를 얻습니다.",
          canPick: () => true,
          apply: (s) => {
            s.coins += 10;
            return "금화 10개를 얻었습니다";
          }
        }
      ]
    },
    {
      id: "nerissa_lake",
      name: "진주 여왕 네리사의 거울 호수",
      portrait: "nerissa.webp",
      story: "맑은 거울 호수 수면 위로 진주 여왕 네리사가 모습을 드러냅니다. \"수면은 거짓을 비추지 않습니다. 그대가 바라는 투영을 고르세요.\"",
      choices: [
        {
          title: "🪞 수면의 투영",
          desc: "강화된 카드 한 장을 복제합니다. 없으면 K 한 장을 황금 인장으로 강화해 복제합니다.",
          canPick: () => true,
          apply: (s, rng) => {
            let target = s.masterDeck.find((c) => c.enchant);
            if (!target) {
              const kings = s.masterDeck.filter((c) => c.rank === 13);
              target = kings[Math.floor(rng() * kings.length)] || s.masterDeck[0];
              target.enchant = "gold";
            }
            s.masterDeck.push({ ...target, id: newCardId() });
            return `거울 수면이 [${rankStr(target.rank)}${SUIT_SYMBOL[target.suit]}] 강화 카드를 복제했습니다!`;
          }
        },
        {
          title: "🫧 심해의 진주 성배 (금화 11)",
          desc: "유물 칸이 5칸에서 6칸으로 늘어납니다.",
          canPick: (s) => s.coins >= 11 && s.maxRelics < 6,
          apply: (s) => {
            s.coins -= 11;
            s.maxRelics += 1;
            return "유물 칸이 6칸이 되었습니다";
          }
        }
      ]
    },
    {
      id: "leon_camp",
      name: "근위기사단장 레온하르트의 병영",
      portrait: "leon.webp",
      story: "성광이 깃든 검을 짚은 레온하르트가 외칩니다! \"자세가 훌륭하군! 선봉에 서서 전공을 세우겠나, 보급을 받겠나?\"",
      choices: [
        {
          title: "🛡️ 선봉 돌격 서약",
          desc: "다음 라운드 목표가 18% 높아지고, 통과하면 금화 18개를 더 받습니다.",
          canPick: () => true,
          apply: (s) => {
            s.vanguardPact = true;
            return "이번 라운드를 통과하면 금화 18개를 더 받습니다";
          }
        },
        {
          title: "🎒 기사단 군수품 수령",
          desc: "천공의 날개 하나와 금화 5개를 받습니다.",
          canPick: () => true,
          apply: (s) => {
            const wing = { ...POTION_POOL.find((p) => p.id === "omni_wing") };
            discover(wing.id);
            s.potions.push(wing);
            s.coins += 5;
            return "천공의 날개와 금화 5개를 받았습니다";
          }
        }
      ]
    },
    {
      id: "marco_light", name: "등대지기 마르코의 등불", portrait: "marco.webp",
      story: "등대섬의 늙은 등대지기 마르코가 낡은 등불을 들어 올립니다. \"안개가 짙은 밤일세. 길을 비춰 줄까, 짐을 나눠 줄까?\"",
      choices: [
        { title: "🕯️ 등대 불빛 (금화 6)", desc: "다음 라운드 목표가 12% 낮아집니다.", canPick: (s) => s.coins >= 6, apply: (s) => { s.coins -= 6; s.beacon = true; return "등대 불빛이 길을 비춥니다. 목표가 낮아졌습니다"; } },
        { title: "🎒 뱃사람의 짐", desc: "무작위 물약 하나와 금화 4개를 얻습니다.", canPick: () => true, apply: (s, rng) => { const p = { ...POTION_POOL[Math.floor(rng() * POTION_POOL.length)] }; discover(p.id); s.potions.push(p); s.coins += 4; return `${p.name} 하나와 금화 4개를 얻었습니다`; } }
      ]
    },
    {
      id: "zula_rite", name: "대주술사 줄라의 위무제", portrait: "zula.webp",
      story: "타르쿠스의 모닥불 곁에서 대주술사 줄라가 지팡이를 두드립니다. \"성난 정령을 달래는 밤이다. 너의 카드도 불에 비춰 보겠느냐?\"",
      choices: [
        { title: "🔥 불에 비추기 (금화 7)", desc: "덱에서 무작위 3장에 연쇄(기본 점수 ×1.6)를 새깁니다.", canPick: (s) => s.coins >= 7, apply: (s, rng) => { s.coins -= 7; const pool = s.masterDeck.filter((c) => !c.enchant); shuffleWithRng(pool.length ? pool : [...s.masterDeck], rng).slice(0, 3).forEach((c) => { c.enchant = "chain"; }); return "카드 세 장에 연쇄를 새겼습니다"; } },
        { title: "🥁 북소리 듣기", desc: "원정 내내 모든 카드 +4점, 필살기 게이지 50%.", canPick: () => true, apply: (s) => { s.blessingBonus += 4; s.ultCharge = Math.min(100, s.ultCharge + 50); return "원정 내내 모든 카드가 4점을 더 냅니다"; } }
      ]
    },
    {
      id: "leonis_hunt", name: "갈기 군주 레오니스의 초원", portrait: "leonis.webp",
      story: "바람 초원 성채의 군주 레오니스가 호탕하게 웃습니다. \"빈손으로 달리는 자가 가장 빠르지! 짐을 덜겠나, 나와 함께 달리겠나?\"",
      choices: [
        { title: "💰 짐 덜기", desc: "가진 물약을 모두 넘기고 하나에 금화 7개씩 받습니다.", canPick: (s) => s.potions.length > 0, apply: (s) => { const n = s.potions.length; s.potions = []; s.coins += n * 7; return `물약 ${n}개를 금화 ${n * 7}개로 바꿨습니다`; } },
        { title: "🐾 함께 달리기", desc: "다음 라운드를 콤보 3배로 시작합니다.", canPick: () => true, apply: (s) => { s.openCombo = true; return "콤보 3배로 시작합니다. 첫 점수부터 6초를 셉니다"; } }
      ]
    },
    {
      id: "barkas_arena", name: "대족장 바르카스의 투기장", portrait: "barkas.webp",
      story: "타르쿠스 투기장에서 대족장 바르카스가 주먹을 맞부딪칩니다. \"말은 필요 없다. 네 실력을 걸어라!\"",
      choices: [
        { title: "⚔️ 결투 받아들이기", desc: "다음 라운드 목표가 25% 높아지고, 통과하면 희귀 유물 하나를 얻습니다.", canPick: () => true, apply: (s) => { s.duel = true; return "결투가 시작됩니다. 통과하면 희귀 유물을 얻습니다"; } },
        { title: "🛡️ 구경하고 가기", desc: "내기에서 딴 금화 9개를 받습니다.", canPick: () => true, apply: (s) => { s.coins += 9; return "금화 9개를 받았습니다"; } }
      ]
    }
  ];

  // 3·6·9라운드 = 톱니 언덕의 거인 → 잿빛 왕 → 말라카르. 그 뒤는 무한의 지맥
  const BOSS_GIMMICKS = [
    { id: "no_combo", name: "시계태엽 거인", portrait: "boss_clockgiant.webp", desc: "콤보가 절반만 오릅니다", quote: "째깍… 서두르는 손은 나를 이길 수 없다." },
    { id: "black_tax", name: "잿빛 왕 모르간", portrait: "villain_morgan.webp", desc: "검은 카드(♠♣) 점수가 절반입니다", quote: "멈춘 시간 속에서 영원히 머물러라." },
    { id: "reverse_stack", name: "총괄 조율사 말라카르", portrait: "villain_malakar.webp", desc: "줄을 거꾸로, 작은 수에서 큰 수로 쌓습니다. 빈 줄엔 A", quote: "모든 것을 처음으로 되돌리겠다." },
    { id: "stock_limit", name: "심연석 수호자", portrait: "boss_abyssguard.webp", desc: "덱을 두 번만 다시 뽑을 수 있습니다", quote: "심연석이 네 퇴로를 봉인한다." },
    { id: "red_tax", name: "심연의 점성술사", portrait: "boss_astrologer.webp", desc: "붉은 카드(♥♦) 점수가 절반입니다", quote: "붉은 별에 값을 치러라." },
    { id: "royal_toll", name: "공허의 수호자 오메가", portrait: "villain_omega.webp", desc: "문양 칸 점수가 절반입니다", quote: "질서를 연산에서 제외한다." },
    { id: "low_tax", name: "화산룡 이그니스", portrait: "boss_ignis.webp", desc: "7 이하 카드 점수가 절반입니다", quote: "작은 불씨는 내 숨결에 꺼진다." },
    { id: "slow_ult", name: "유령 제독 모르벨", portrait: "boss_morvel.webp", desc: "필살기 게이지가 절반만 찹니다", quote: "돛을 내려라. 여기서는 바람도 죽는다." },
    { id: "chain_four", name: "독 히드라", portrait: "boss_hydra.webp", desc: "네 줄이 사슬에 묶여 시작합니다", quote: "…쉬이이익!" },
    { id: "refill_toll", name: "광산 감독관 볼그", portrait: "boss_volg.webp", desc: "덱을 다시 뽑을 때마다 금화 3개를 잃습니다", quote: "파낸 만큼 내놓아라. 예외는 없다." }
  ];
  // 9라운드까지는 정해진 셋, 그 뒤로는 나머지 일곱이 원정마다 다른 차례로(한 바퀴 안에서는 겹치지 않음)
  const bossFor = (r, seed = state.seed) => {
    const i = r / 3 - 1, pool = BOSS_GIMMICKS.slice(3); if (i < 3) return BOSS_GIMMICKS[i];
    const turn = Math.floor((i - 3) / pool.length);
    return shuffleWithRng(pool, makeRng(`${seed}:boss:${turn}`))[(i - 3) % pool.length];
  };

  const MERCHANTS = [
    {
      name: "타르쿠스 교역상",
      portrait: "tshop.webp",
      quotes: [
        "빛의 맹약이든 잿불 연맹이든 동전이 번쩍이기만 하면 환영이오!",
        "붉은 바위 협곡의 귀한 광석부터 심해 진주까지, 없는 게 없소이다!",
        "투기장 날엔 물건이 금방 동나오, 서둘러 고르시오!"
      ]
    },
    {
      name: "황금 상인 골디",
      portrait: "merchant_goldie.webp",
      quotes: [
        "사금 항구에서 갓 들여온 진귀한 유물들이오, 구경해 보시오!",
        "금화 주머니가 두둑할수록 살아남을 확률도 높아지는 법이지!",
        "오늘의 특별 매물이오. 마음에 들면 망설이지 마시오!"
      ]
    }
  ];

  const STARTER_DECKS = [
    {
      id: "pinkle", name: "수석 발명가 핑클", portrait: "pinkle.webp",
      desc: "반전 비약, 연금 금화병, 금화 14개로 시작",
      ultName: "초특급 연금 대폭발",
      ultDesc: "강화하지 않은 앞면 카드를 세 장까지 강화하고 금화 6개와 점수를 얻습니다",
      ultQuote: "잠깐! 그 빨간 버튼은— 펑!! 대성공이야!",
      coins: 14, drawMode: 1, relicIds: [], potionIds: ["color_flip", "gold_transmute"]
    },
    {
      id: "sky", name: "비행선 선장 스카이", portrait: "sky.webp",
      desc: "상인의 반지, 바람의 주문서, 금화 12개로 시작. 세 장씩 뽑고 점수 ×1.3",
      ultName: "천공함 전탄 포격",
      ultDesc: "뒷면 카드를 세 장까지 뒤집고 콤보가 1.5 오릅니다",
      ultQuote: "전속 전진! 구름 위의 승자는 언제나 우리 차지라네!",
      coins: 12, drawMode: 3, relicIds: ["merchant_ring"], potionIds: ["deck_shuffle"]
    },
    {
      id: "serafina", name: "대사제 세라피나", portrait: "serafina.webp",
      desc: "점성술사의 깃펜, 별빛 인챈트, 금화 10개로 시작",
      ultName: "새벽 대성당의 성광",
      ultDesc: "콤보가 바로 5배가 되고 물약 하나를 얻습니다",
      ultQuote: "새벽의 빛이 어둠을 걷어내고 앞길을 비추리라!",
      coins: 10, drawMode: 1, relicIds: ["astral_quill"], potionIds: ["enchant_foil"]
    },
    {
      id: "karon", name: "망령 군주 카론", portrait: "karon.webp",
      desc: "흑요석 룬, 문양 변환서, 금화 10개로 시작",
      ultName: "잿빛 묘역의 영혼참",
      ultDesc: "줄 맨 끝 카드 두 장을 알맞은 수로 바꿔 문양 칸에 올립니다",
      ultQuote: "잿빛 묘역의 이름으로, 심연의 찌꺼기들을 베어 넘기겠다!",
      coins: 10, drawMode: 1, relicIds: ["obsidian_rune"], potionIds: ["suit_cycle"]
    }
  ];

  // Deterministic Seeded PRNG (FNV-1a + Mulberry32)
  // 영웅마다 더 여는 시작 짐: 6라운드 통과, 세 번 승리
  const GEARS = {
    pinkle: [{ name: "실험 가방", desc: "황금 인장서, 성장 엘릭서, 금화 9개", coins: 9, drawMode: 1, relicIds: [], potionIds: ["enchant_gold", "rank_up"] }, { name: "태엽 상자", desc: "시계 거인의 톱니, 금화 6개", coins: 6, drawMode: 1, relicIds: ["clockwork_gear"], potionIds: [] }],
    sky: [{ name: "정찰 항로", desc: "벨벳 장갑, 천공의 날개, 금화 12개. 세 장씩 뽑고 점수 ×1.3", coins: 12, drawMode: 3, relicIds: ["velvet_glove"], potionIds: ["omni_wing"] }, { name: "화물 항로", desc: "호박색 주사위, 금화 16개. 한 장씩 뽑음", coins: 16, drawMode: 1, relicIds: ["amber_dice"], potionIds: [] }],
    serafina: [{ name: "새벽 순례", desc: "별의 나침반, 금화 7개", coins: 7, drawMode: 1, relicIds: ["star_compass"], potionIds: [] }, { name: "성가대", desc: "황금 모래시계, 금화 6개", coins: 6, drawMode: 1, relicIds: ["combo_hourglass"], potionIds: [] }],
    karon: [{ name: "묘지기의 삽", desc: "아케론의 송곳니, 바람의 주문서, 금화 8개", coins: 8, drawMode: 1, relicIds: ["acheron_fang"], potionIds: ["deck_shuffle"] }, { name: "은빛 씨앗", desc: "은빛 숲의 씨앗, 성장 엘릭서, 금화 7개", coins: 7, drawMode: 1, relicIds: ["growing_seed"], potionIds: ["rank_up"] }]
  };
  const gearOpen = (h, k) => k === 0 || (k === 1 ? saveData.heroBest[h] >= 6 : saveData.heroWins[h] >= 3);
  const backOpen = (h) => !h || saveData.heroWins[h] >= 1;

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeRng(seedStr) {
    let a = hashSeed(seedStr) || 1;
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randomSeedCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "M-";
    for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function shuffleWithRng(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Local date key (YYYY-MM-DD in local timezone)
  function getLocalTodayKey(add = 0) {
    const d = new Date(); d.setDate(d.getDate() + add);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }
  const today = () => getLocalTodayKey();
  const dayBefore = () => getLocalTodayKey(-1);

  // 저장값 · 가져온 파일은 모두 여기서 검사(모르는 값은 버림)
  const num = (v, max = 1e12, d = 0) => (Number.isFinite(+v) && v !== null && v !== "" && +v >= 0 ? Math.min(max, +v) : d);
  const HERO_IDS = ["pinkle", "sky", "serafina", "karon"], DIFFS = {
    easy: { name: "쉬움", base: 240, grow: 1.36, board: "easy" },
    normal: { name: "보통", base: 280, grow: 1.45, board: "all" },
    hard: { name: "어려움", base: 320, grow: 1.52, board: "hard" }
  };
  const diffOf = (d) => (Object.prototype.hasOwnProperty.call(DIFFS, d) ? d : "normal"), dateStr = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  // 원정 기록: log = [라운드, 점수, 목표], hit = 가장 큰 한 수
  const cleanRecord = (r) => ({
    log: (Array.isArray(r?.log) ? r.log : []).filter((x) => Array.isArray(x) && x.length === 3).slice(-60).map((x) => x.map((v) => Math.round(num(v)))),
    hit: { p: Math.round(num(r?.hit?.p)), r: Math.round(num(r?.hit?.r, 999)), t: /^((10|[2-9AJQK])[♥♦♠♣]|필살기)$/.test(r?.hit?.t) ? r.hit.t : "" },
    relics: (Array.isArray(r?.relics) ? r.relics : []).map((x) => (typeof x === "string" ? x : x?.id)).filter((x) => RELIC_POOL.some((q) => q.id === x)).slice(0, 12)
  });
  function cleanSave(p) {
    p = p && typeof p === "object" ? p : {};
    const list = (v) => (Array.isArray(v) ? v : []), known = new Set([...RELIC_POOL, ...POTION_POOL].map((x) => x.id));
    return {
      bestRound: Math.max(1, Math.round(num(p.bestRound, 999, 1))), bestScore: Math.round(num(p.bestScore)),
      discovered: [...new Set(["color_flip", ...list(p.discovered).filter((x) => known.has(x))])],
      streak: Math.round(num(p.streak, 9999)), bestStreak: Math.round(num(p.bestStreak, 9999)), dailyDate: dateStr(p.dailyDate),
      topRuns: list(p.topRuns).filter((r) => r && dateStr(r.date)).map((r) => ({ ...cleanRecord(r), date: r.date, round: Math.round(num(r.round, 999, 1)), score: Math.round(num(r.score)), hero: HERO_IDS.includes(r.hero) ? r.hero : "pinkle", diff: diffOf(r.diff) })).slice(0, 10),
      achievements: ACHIEVEMENTS.map((a) => a.id).filter((x) => list(p.achievements).includes(x)),
      heroWins: Object.fromEntries(HERO_IDS.map((h) => [h, Math.round(num(p.heroWins?.[h], 9999))])),
      heroBest: Object.fromEntries(HERO_IDS.map((h) => [h, Math.max(Math.round(num(p.heroBest?.[h], 999)), num(p.heroWins?.[h], 9999) >= 1 ? 9 : 0, ...list(p.topRuns).filter((r) => r?.hero === h).map((r) => Math.round(num(r.round, 999, 1)) - 1))])),
      gear: Object.fromEntries(HERO_IDS.map((h) => [h, [1, 2].includes(p.gear?.[h]) ? p.gear[h] : 0])), back: HERO_IDS.includes(p.back) ? p.back : "",
      dayStreak: Math.round(num(p.dayStreak, 99999)), dayBest: Math.round(num(p.dayBest, 99999)),
      seenHelp: !!p.seenHelp, nick: typeof p.nick === "string" ? p.nick.slice(0, 12) : "", speed: p.speed === 2 ? 2 : 1,
      diff: diffOf(p.diff), suit4: !!p.suit4, vib: p.vib !== false
    };
  }
  function loadSave() { let p = null; try { p = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (_) {} return cleanSave(p); }
  const saveData = loadSave();
  // 다른 탭이나 설치한 앱에서 쌓은 기록을 읽어 와, 서로 덮어쓰지 않게 함
  let saveOk = true;
  function pullSave() { let t = null; try { t = localStorage.getItem(SAVE_KEY); } catch (_) {} if (!saveOk || !t || t === JSON.stringify(saveData)) return; Object.assign(saveData, loadSave()); }
  let store = null; // 한 번만 확인
  const canStore = () => (store === null ? (store = tryStore()) : store);
  const tryStore = () => { try { localStorage.setItem("melis_scard_t", "1"); localStorage.removeItem("melis_scard_t"); return true; } catch (_) { return false; } };
  function persistSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); saveOk = true; } catch (_) { saveOk = false; }
  }
  function discover(id) {
    if (id && !state.tutorial && !saveData.discovered.includes(id)) {
      saveData.discovered.push(id);
      persistSave();
    }
  }
  function unlockAchievement(id) {
    if (!state.tutorial && !saveData.achievements.includes(id)) {
      saveData.achievements.push(id);
      persistSave();
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (ach) {
        setTimeout(() => { SoundFX.award(); toast(`업적 달성: ${ach.name}`); }, 700);
      }
    }
  }

  const state = {
    phase: "title",
    daily: false,
    dailyRanked: false, // 오늘의 원정 첫 판인지
    diff: "normal",
    beacon: false, duel: false, openCombo: false, comboHold: false, // 사건에서 받은 다음 라운드 효과
    log: [], hit: { p: 0, r: 0, t: "" }, // 원정 기록
    tutorial: null, // 연습 판이면 지금 단계 번호
    shopBought: [],
    shopHad: [], // 상점에 들어올 때 가진 유물(다시 열어도 같은 물건이 나오게)
    lastBonus: 0,
    seed: randomSeedCode(),
    heroId: "pinkle",
    ultCharge: 35,
    maxRelics: 5,
    blessingBonus: 0,
    vanguardPact: false,
    omniMoveReady: false,
    endlessMode: false,
    round: 1,
    isBoss: false,
    bossGimmick: null,
    refillsLeft: 99,
    drawMode: 1,
    nextDrawMode: 1,
    seedBonus: 0,
    rerollCount: 0,
    freeRerollUsed: false,
    shuffleCount: 0,
    roundCleared: false,
    score: 0,
    targetScore: 280,
    coins: 14,
    combo: 1,
    comboTimer: null,
    shopOpenTimer: null,
    autoFinishTimer: null,
    speed: 1,
    masterDeck: [],
    stock: [],
    waste: [],
    foundations: { H: [], D: [], S: [], C: [] },
    tableau: [[], [], [], [], [], [], []],
    relics: [],
    potions: [{ ...POTION_POOL[0] }],
    activePotionIndex: -1,
    selectedDeckCardId: null,
    history: [],
    totalScore: 0
  };

  // 화면 요소는 id 로 바로 씀
  const el = new Proxy({}, { get: (t, k) => t[k] || (t[k] = document.getElementById(k)) });


  const rankStr = (r) => RANK_LABEL[r] || String(r);
  const hasRelic = (id) => state.relics.some((r) => r.id === id);
  const getCurrentHero = () => STARTER_DECKS.find((h) => h.id === state.heroId) || STARTER_DECKS[0];

  function getActiveSynergies() {
    const active = [];
    SYNERGY_DEFS.forEach((syn) => {
      const count = syn.members.filter((m) => hasRelic(m)).length;
      if (count >= syn.min) active.push({ ...syn, count });
    });
    return active;
  }

  function wouldTriggerSynergy(relicId) {
    if (hasRelic(relicId)) return false;
    return SYNERGY_DEFS.some((syn) => {
      if (!syn.members.includes(relicId)) return false;
      const owned = syn.members.filter((m) => hasRelic(m)).length;
      return owned >= 1;
    });
  }

  // ==================== 60fps Canvas VFX & Cut-in Engine ====================
  const LOW_FX = matchMedia("(pointer: coarse)").matches; // 폰에서는 번짐 효과를 줄여 가볍게
  const VFX = (() => {
    const particles = [];
    const rings = [];
    const beams = [];
    const pillars = [];
    let rafId = null;
    let cutinTimer = null;
    let flashTimer = null;

    function resize() {
      if (!el.fxCanvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.fxCanvas.width = Math.floor(window.innerWidth * dpr);
      el.fxCanvas.height = Math.floor(window.innerHeight * dpr);
      const c = el.fxCanvas.getContext("2d");
      if (c) c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resize);
    setTimeout(resize, 0);

    function ensureLoop() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function burst(x, y, opts = {}) {
      const count = opts.count || 24;
      const colors = opts.colors || ["#ffe078", "#ffb84d", "#fff6d6"];
      const speed = opts.speed || 5.2;
      const gravity = opts.gravity ?? 0.12;
      const life = opts.life || 38;
      const shape = opts.shape || "spark"; // "spark" | "star" | "coin" | "wind"
      for (let i = 0; i < count; i++) {
        const ang = opts.spread === "up"
          ? -Math.PI / 2 + (Math.random() - 0.5) * 1.35
          : (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const spd = speed * (0.45 + Math.random() * 0.85);
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          g: gravity,
          size: (opts.size || 4.5) * (0.65 + Math.random() * 0.7),
          color: colors[i % colors.length],
          age: 0,
          maxAge: Math.round(life * (0.75 + Math.random() * 0.5)),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          shape
        });
      }
      ensureLoop();
    }

    function magicRing(x, y, color = "#ffe082", maxR = 78, maxAge = 30) {
      rings.push({ x, y, color, maxR, age: 0, maxAge, rot: Math.random() * Math.PI });
      ensureLoop();
    }

    function slashBeam(x1, y1, x2, y2, color = "#7be8ff", maxAge = 24) {
      beams.push({ x1, y1, x2, y2, color, age: 0, maxAge });
      ensureLoop();
    }

    function lightPillar(x, color = "rgba(255, 224, 130, 0.75)", width = 74, maxAge = 36) {
      pillars.push({ x, color, width, age: 0, maxAge });
      ensureLoop();
    }

    function flash(color = "rgba(255, 224, 130, 0.55)") {
      if (!el.screenFlash) return;
      el.screenFlash.style.background = color;
      el.screenFlash.classList.add("active");
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => el.screenFlash.classList.remove("active"), 90);
    }

    function cutin({ portrait, tag, title, quote, isBoss = false }) {
      if (!el.ultCutin) return;
      el.cutinPortrait.src = `assets/portraits/${portrait}`;
      el.cutinTag.textContent = tag;
      el.cutinTitle.textContent = title;
      el.cutinQuote.textContent = quote;
      el.ultCutin.classList.toggle("boss-mode", isBoss);
      el.ultCutin.classList.remove("hidden");
      el.ultCutin.style.animation = "none";
      void el.ultCutin.offsetWidth;
      el.ultCutin.style.animation = "";
      clearTimeout(cutinTimer);
      cutinTimer = setTimeout(() => el.ultCutin.classList.add("hidden"), 1500);
    }

    function drawStar(c, r) {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.38;
        const a = (i * Math.PI) / 4;
        if (i === 0) c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath();
      c.fill();
    }

    function tick() {
      const c = el.fxCanvas?.getContext("2d");
      if (!c) { rafId = null; return; }
      c.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // 1. Light Pillars
      for (let i = pillars.length - 1; i >= 0; i--) {
        const pl = pillars[i];
        pl.age++;
        const p = pl.age / pl.maxAge;
        const alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        const w = pl.width * (1 - p * 0.35);
        const grad = c.createLinearGradient(pl.x - w / 2, 0, pl.x + w / 2, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, pl.color);
        grad.addColorStop(1, "rgba(255,255,255,0)");
        c.save();
        c.globalAlpha = Math.max(0, alpha * 0.75);
        c.fillStyle = grad;
        c.fillRect(pl.x - w / 2, 0, w, window.innerHeight);
        c.restore();
        if (pl.age >= pl.maxAge) pillars.splice(i, 1);
      }

      // 2. Magic Rune Rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.age++;
        const p = rg.age / rg.maxAge;
        const ease = 1 - Math.pow(1 - p, 3);
        const r = 14 + (rg.maxR - 14) * ease;
        c.save();
        c.translate(rg.x, rg.y);
        c.rotate(rg.rot + p * 1.4);
        c.globalAlpha = Math.max(0, 1 - p);
        c.strokeStyle = rg.color;
        c.lineWidth = 2.4 * (1 - p * 0.5);
        c.beginPath();
        c.arc(0, 0, r, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        c.stroke();
        // Inner 6-point hexagram rune
        for (let tri = 0; tri < 2; tri++) {
          c.beginPath();
          for (let k = 0; k < 3; k++) {
            const a = (k * Math.PI * 2) / 3 + (tri * Math.PI) / 3;
            const px = Math.cos(a) * r * 0.72;
            const py = Math.sin(a) * r * 0.72;
            if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath();
          c.stroke();
        }
        c.restore();
        if (rg.age >= rg.maxAge) rings.splice(i, 1);
      }

      // 3. Slash / Cannon Beams
      for (let i = beams.length - 1; i >= 0; i--) {
        const bm = beams[i];
        bm.age++;
        const p = bm.age / bm.maxAge;
        c.save();
        c.globalAlpha = Math.max(0, 1 - p);
        c.strokeStyle = bm.color;
        c.shadowColor = bm.color;
        c.shadowBlur = 18;
        c.lineWidth = Math.max(1, 18 * (1 - p));
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(bm.x1, bm.y1);
        c.lineTo(bm.x2, bm.y2);
        c.stroke();
        c.strokeStyle = "#ffffff";
        c.lineWidth = Math.max(0.5, 6 * (1 - p));
        c.stroke();
        c.restore();
        if (bm.age >= bm.maxAge) beams.splice(i, 1);
      }

      // 4. Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.age++;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += pt.g;
        pt.vx *= 0.97;
        pt.rot += pt.vrot;
        const p = pt.age / pt.maxAge;
        c.save();
        c.translate(pt.x, pt.y);
        c.rotate(pt.rot);
        c.globalAlpha = Math.max(0, 1 - p);
        c.fillStyle = pt.color;
        c.shadowColor = pt.color;
        c.shadowBlur = LOW_FX ? 0 : 8;
        if (pt.shape === "star") {
          drawStar(c, pt.size * (1 - p * 0.3));
        } else if (pt.shape === "coin") {
          c.beginPath();
          c.ellipse(0, 0, pt.size * Math.abs(Math.cos(pt.rot * 2) * 0.7 + 0.3), pt.size, 0, 0, Math.PI * 2);
          c.fill();
        } else if (pt.shape === "wind") {
          c.fillRect(-pt.size * 2.2, -1.2, pt.size * 4.4, 2.4);
        } else {
          c.beginPath();
          c.arc(0, 0, pt.size * (1 - p * 0.4), 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
        if (pt.age >= pt.maxAge) particles.splice(i, 1);
      }

      if (particles.length || rings.length || beams.length || pillars.length) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    return { burst, magicRing, slashBeam, lightPillar, flash, cutin };
  })();

  function addUltCharge(amount) {
    if (state.ultCharge >= 100) return;
    if (state.phase === "play" && state.bossGimmick?.id === "slow_ult") amount *= 0.5;
    const prev = state.ultCharge;
    state.ultCharge = Math.min(100, state.ultCharge + amount);
    if (prev < 100 && state.ultCharge >= 100) {
      SoundFX.ultimateReady?.();
      toast("필살기를 쓸 수 있습니다");
    }
  }

  function closeInspector() {
    el.itemInspector.classList.add("hidden");
  }

  function openInspector(title, desc, actionLabel, actionStyle, onAction) {
    el.inspectorTitle.textContent = title;
    el.inspectorDesc.textContent = desc;
    if (actionLabel && onAction) {
      el.inspectorActionBtn.textContent = actionLabel;
      el.inspectorActionBtn.className = `btn ${actionStyle || "main"}`;
      el.inspectorActionBtn.onclick = () => {
        closeInspector();
        onAction();
      };
      el.inspectorActionBtn.classList.remove("hidden");
    } else {
      el.inspectorActionBtn.classList.add("hidden");
    }
    app.appendChild(el.itemInspector);
    el.itemInspector.classList.remove("hidden");
  }

  function pulseRelic(id, delayMs = 0) {
    const relicObj = RELIC_POOL.find((r) => r.id === id);
    setTimeout(() => {
      SoundFX.relicTrigger?.(relicObj?.rarity || "common");
      const node = el.relicSlots.querySelector(`[data-relic="${id}"]`);
      if (!node) return;
      node.classList.remove("pulse");
      void node.offsetWidth;
      node.classList.add("pulse");
      const r = node.getBoundingClientRect();
      if (r.width > 0) {
        VFX.burst(r.left + r.width / 2, r.top + r.height / 2, {
          count: 8, speed: 2.6, size: 3.2, life: 22, gravity: 0.04,
          colors: relicObj?.rarity === "legendary" ? ["#ffd866", "#fff4b8", "#ff9e44"] : ["#9ee6ff", "#ffe082"]
        });
      }
    }, delayMs);
  }

  // 복제한 카드의 번호: 덱에 없는 가장 작은 수
  function newCardId() { let n = 1; while (state.masterDeck.some((c) => c.id === `x_${n}`)) n++; return `x_${n}`; }
  function createMasterDeck() {
    const deck = [];
    let uid = 1;
    for (const s of SUITS) {
      for (let r = 1; r <= 13; r++) {
        deck.push({ id: `c_${uid++}_${s}${r}`, suit: s, rank: r, faceUp: false, enchant: null });
      }
    }
    return deck;
  }

  function createDeck() {
    if (!state.masterDeck.length) state.masterDeck = createMasterDeck();
    const deck = state.masterDeck.map((c) => ({ ...c, faceUp: false, chained: false, ts: false, fs: false }));
    const rng = makeRng(`${state.seed}:deal:${state.round}`);
    return shuffleWithRng(deck, rng);
  }

  function syncCardToMaster(card) {
    const m = state.masterDeck.find((c) => c.id === card.id);
    if (m) {
      m.suit = card.suit;
      m.rank = card.rank;
      m.enchant = card.enchant || null;
    }
  }

  function clearPendingTimers() {
    if (state.shopOpenTimer) {
      clearTimeout(state.shopOpenTimer);
      state.shopOpenTimer = null;
    }
    if (state.autoFinishTimer) {
      clearInterval(state.autoFinishTimer);
      state.autoFinishTimer = null;
    }
  }

  function saveHistory() {
    state.history.push(JSON.stringify({
      stock: state.stock,
      waste: state.waste,
      foundations: state.foundations,
      tableau: state.tableau,
      score: state.score,
      totalScore: state.totalScore,
      hit: state.hit,
      coins: state.coins,
      refillsLeft: state.refillsLeft,
      combo: state.combo, comboHold: state.comboHold,
      potions: state.potions,
      relics: state.relics,
      masterDeck: state.masterDeck,
      seedBonus: state.seedBonus,
      shuffleCount: state.shuffleCount,
      ultCharge: state.ultCharge,
      omniMoveReady: state.omniMoveReady
    }));
    if (state.history.length > 25) state.history.shift();
  }

  function undo() {
    if (state.phase !== "play" || state.roundCleared || dragLive || state.tutorial) return SoundFX.error();
    if (!state.history.length) return SoundFX.error();
    clearPendingTimers();
    Object.assign(state, JSON.parse(state.history.pop()));
    if (state.combo > 1 && !state.comboHold) startComboClock(); // 되돌려도 콤보가 멈춰 있지 않게
    state.activePotionIndex = -1;
    el.potionBanner.classList.add("hidden");
    closeInspector();
    SoundFX.cardFlip();
    render();
  }

  function dealRound() {
    clearPendingTimers();
    closeInspector();
    state.drawMode = state.nextDrawMode;
    const deck = createDeck();
    state.tableau = [[], [], [], [], [], [], []];
    state.foundations = { H: [], D: [], S: [], C: [] };
    state.waste = [];
    state.stock = [];
    state.activePotionIndex = -1;
    state.history = [];
    state.score = 0;
    state.combo = state.openCombo ? 3 : 1;
    state.comboHold = state.openCombo; // 첫 점수를 낼 때까지 콤보를 붙들어 둠(이어하기에도 저장)
    state.openCombo = false;
    state.rerollCount = 0;
    state.freeRerollUsed = false;
    state.shuffleCount = 0;
    state.omniMoveReady = false;
    state.roundCleared = false;
    if (state.round >= 12) unlockAchievement("endless_12");
    state.isBoss = state.round % 3 === 0;
    SoundFX.setBGMMode(state.isBoss ? "boss" : Scene.region(state.round).bgm);
    state.bossGimmick = state.isBoss
      ? bossFor(state.round)
      : null;
    if (state.isBoss && state.bossGimmick) {
      SoundFX.bossIntro?.();
      VFX.flash("rgba(190, 28, 36, 0.45)");
      VFX.cutin({
        portrait: state.bossGimmick.portrait,
        tag: `${state.round}라운드 보스`,
        title: state.bossGimmick.name,
        quote: state.bossGimmick.quote,
        isBoss: true
      });
    }
    state.refillsLeft = state.bossGimmick?.id === "stock_limit" ? 2 : 99;
    const pactMult = (state.vanguardPact ? 1.18 : 1) * (state.beacon ? 0.88 : 1) * (state.duel ? 1.25 : 1);
    state.targetScore = Math.round(DIFFS[state.diff].base * Math.pow(DIFFS[state.diff].grow, state.round - 1) * (state.isBoss ? 1.15 : 1) * pactMult);
    if (state.round > saveData.bestRound) {
      saveData.bestRound = state.round;
      persistSave();
    }

    for (let c = 0; c < 7; c++) {
      for (let r = 0; r <= c; r++) {
        const card = deck.pop();
        if (!card) break;
        card.faceUp = r === c;
        card.chained = false;
        card.ts = card.fs = false; // 이번 라운드에 점수를 냈는지
        state.tableau[c].push(card);
      }
    }
    // Boss Hazard: wrap 2 tableau top cards in Abyssal Chains
    if (state.isBoss) {
      (state.bossGimmick?.id === "chain_four" ? [1, 2, 4, 5] : [2, 5]).forEach((colIdx) => {
        const pile = state.tableau[colIdx];
        if (pile && pile.length) pile[pile.length - 1].chained = true;
      });
    }
    state.stock = deck;
    el.potionBanner.classList.add("hidden");
    clearTimeout(state.comboTimer);
    SoundFX.shuffle();
    render({ still: true });
    dealAnimation();
  }

  function scheduleShopIfCleared() {
    if (!state.tutorial && state.score >= state.targetScore && !state.roundCleared) {
      state.roundCleared = true;
      clearPendingTimers();
      closeInspector();
      state.shopOpenTimer = setTimeout(openShop, 900 / state.speed);
    }
  }

  function shatterChain(card, x, y) {
    if (!card || !card.chained) return;
    card.chained = false;
    SoundFX.chainBreak?.();
    unlockAchievement("chain_breaker");
    addUltCharge(15);
    const cx = x || window.innerWidth / 2, cy = y || window.innerHeight * 0.48;
    VFX.magicRing(cx, cy, "#c792ff", 86, 28);
    VFX.burst(cx, cy, { count: 28, speed: 5.8, shape: "star", colors: ["#c792ff", "#ffe082", "#ffffff"] });
    state.score += 50;
    state.totalScore += 50;
    spawnFloat("사슬 풀림 +50", cx, cy - 14, true);
    scheduleShopIfCleared();
  }

  function startComboClock() {
    state.comboHold = false;
    clearTimeout(state.comboTimer);
    const comboMs = 6000; // 폰에서도 쫓기지 않게 6초
    state.comboTimer = setTimeout(() => { state.combo = 1; paintCombo(); }, comboMs);
    el.comboBar.getAnimations?.().forEach((a) => a.cancel());
    el.comboBar.animate?.([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: comboMs });
  }

  function addScore(base, x, y, card, toFoundation = false) {
    let pts = base + state.blessingBonus;
    const synergies = getActiveSynergies();
    const hasSyn = (id) => synergies.some((s) => s.id === id);
    const fourGods = synergies.find((s) => s.id === "four_gods");

    let triggerIdx = 0;
    if (card) {
      if (card.enchant === "foil") pts = Math.round(pts * 2);
      if (card.enchant === "chain") {
        pts = Math.round(pts * 1.6);
        addUltCharge(20);
      }
      if (card.enchant === "gold") {
        state.coins += 2;
        SoundFX.coinSmall();
        spawnFloat("금화 +2", (x || window.innerWidth / 2) + 26, (y || window.innerHeight / 2) - 26);
      }
      if (SUIT_COLOR[card.suit] === "red" && hasRelic("flame_ruby")) { pts += 15; pulseRelic("flame_ruby", triggerIdx++ * 100); }
      if (SUIT_COLOR[card.suit] === "black" && hasRelic("obsidian_rune")) { pts += 15; pulseRelic("obsidian_rune", triggerIdx++ * 100); }
      if (card.suit === "H" && hasRelic("morgan_chalice")) { pts += 20; pulseRelic("morgan_chalice", triggerIdx++ * 100); }
      if (card.suit === "D" && hasRelic("diamond_lens")) { pts += 20; pulseRelic("diamond_lens", triggerIdx++ * 100); }
      if (card.suit === "S" && hasRelic("acheron_fang")) { pts += 20; pulseRelic("acheron_fang", triggerIdx++ * 100); }
      if (card.suit === "C" && hasRelic("club_hammer")) { pts += 20; pulseRelic("club_hammer", triggerIdx++ * 100); }
      if (card.rank <= 7 && hasRelic("phoenix_ash")) { pts += 22; pulseRelic("phoenix_ash", triggerIdx++ * 100); }
      if (card.rank % 2 === 0 && hasRelic("luna_bell")) { pts += 13; pulseRelic("luna_bell", triggerIdx++ * 100); }
      if (card.rank % 2 === 1 && hasRelic("sol_medal")) { pts += 13; pulseRelic("sol_medal", triggerIdx++ * 100); }
      if (card.rank >= 11 && hasRelic("royal_seal")) { pts += 28; pulseRelic("royal_seal", triggerIdx++ * 100); }
      if (hasRelic("amber_dice")) { pts += 10; pulseRelic("amber_dice", triggerIdx++ * 100); }
    }

    // Apply Relic Synergies
    if (fourGods) {
      pts += 18;
      if (fourGods.count >= 4) pts = Math.round(pts * 1.45);
    }
    if (hasSyn("sun_moon")) {
      pts += 20;
      state.coins += 1;
    }
    if (hasSyn("twilight")) pts += 18;
    if (hasSyn("rule_breaker")) pts = Math.round(pts * 1.35);

    if (toFoundation && hasRelic("omega_core")) { state.coins += 2; pulseRelic("omega_core", triggerIdx++ * 100); }
    if (hasRelic("growing_seed") && state.seedBonus > 0) { pts += state.seedBonus; pulseRelic("growing_seed", triggerIdx++ * 100); }
    if (toFoundation && hasRelic("star_compass")) { pts = Math.round(pts * 1.5); pulseRelic("star_compass", triggerIdx++ * 100); }
    if (hasRelic("echo_mirror")) { pts *= 2; pulseRelic("echo_mirror", triggerIdx++ * 100); }
    if (state.drawMode === 3) pts = Math.round(pts * 1.3);
    const boss = state.bossGimmick?.id; // 보스의 반감은 유물 · 공명까지 더한 점수에
    if (boss === "royal_toll" ? toFoundation : card && (boss === "red_tax" ? SUIT_COLOR[card.suit] === "red" : boss === "black_tax" ? SUIT_COLOR[card.suit] === "black" : boss === "low_tax" && card.rank <= 7)) pts = Math.round(pts * 0.5);

    const gain = Math.max(1, Math.round(pts * state.combo));
    if (gain > state.hit.p) state.hit = { p: gain, r: state.round, t: card ? rankStr(card.rank) + SUIT_SYMBOL[card.suit] : "필살기" };
    if (gain >= 250) unlockAchievement("big_hit");
    state.score += gain;
    state.totalScore += gain;

    let comboStep = (hasRelic("combo_hourglass") ? 0.5 : 0.2) + (hasSyn("twilight") ? 0.2 : 0);
    if (state.bossGimmick?.id === "no_combo") comboStep *= 0.5;
    state.combo = Math.min(5, +(state.combo + comboStep).toFixed(1));
    if (state.combo >= 5) unlockAchievement("combo_max");
    startComboClock();

    const isCrit = gain >= 80 || state.combo >= 2.5;
    spawnFloat(`+${gain}`, x, y, isCrit);
    if (isCrit) {
      VFX.burst(x || window.innerWidth / 2, y || window.innerHeight / 2, {
        count: 14, speed: 4.2, size: 4, shape: "star",
        colors: ["#ffe680", "#ffb84d", "#8ef0c0"]
      });
    }
    if (gain >= 150) {
      el.app.classList.remove("shake");
      void el.app.offsetWidth;
      el.app.classList.add("shake");
    }
    SoundFX.scoreCombo(Math.round((state.combo - 1) * 2));
    scheduleShopIfCleared();
  }

  // 잠시 뒤 알림: 그사이 원정을 나갔으면 띄우지 않음
  const later = (fn, ms) => { const log = state.log; setTimeout(() => { if (state.phase !== "title" && state.log === log) fn(); }, ms); };
  function toast(text, ms = 2300) {
    document.querySelectorAll(".toast").forEach((n) => n.remove());
    const d = document.createElement("div");
    d.className = "toast"; d.textContent = text; d.style.animationDuration = `${ms}ms`;
    app.appendChild(d); d.style.zIndex = 1300; d.style.pointerEvents = "none";
    setTimeout(() => d.remove(), ms);
  }
  function spawnFloat(text, x, y, isCrit = false) {
    const d = document.createElement("div");
    d.className = `float-score${isCrit ? " crit" : ""}`;
    d.textContent = text;
    d.style.left = `${Math.max(46, Math.min(window.innerWidth - 46, x || window.innerWidth / 2))}px`;
    d.style.top = `${Math.max(56, y || window.innerHeight / 2)}px`;
    el.fxLayer.appendChild(d);
    setTimeout(() => d.remove(), 960);
  }
  function paintCombo() {
    el.comboText.textContent = `x${state.combo.toFixed(1)}`;
    el.comboPill.classList.toggle("on", state.combo > 1);
    el.comboPill.classList.toggle("fever", state.combo >= 2.5);
  }



  const canStackTableau = (card, target) => state.omniMoveReady || fitsTableau(card, target);
  function fitsTableau(card, target) {
    const isReverse = state.bossGimmick?.id === "reverse_stack";
    if (!target) {
      if (hasRelic("king_anywhere")) return true;
      return isReverse ? card.rank === 1 : card.rank === 13;
    }
    if (hasRelic("ace_on_ace") && card.rank === 1 && target.rank === 1) return true;
    const colorOk = hasRelic("same_color_ok") ? true : SUIT_COLOR[card.suit] !== SUIT_COLOR[target.suit];
    const rankOk = isReverse ? card.rank === target.rank + 1 : card.rank === target.rank - 1;
    return colorOk && rankOk;
  }

  const canStackFoundation = (card, suit) => {
    const pile = state.foundations[suit];
    return card.suit === suit && (pile.length === 0 ? card.rank === 1 : card.rank === pile[pile.length - 1].rank + 1);
  };

  function flipTopIfNeeded(col, x, y) {
    const pile = state.tableau[col];
    if (pile.length && !pile[pile.length - 1].faceUp) {
      pile[pile.length - 1].faceUp = true;
      const flipPts = hasRelic("astral_quill") ? 40 : 10;
      if (hasRelic("astral_quill")) pulseRelic("astral_quill");
      state.score += flipPts;
      state.totalScore += flipPts;
      addUltCharge(14);
      spawnFloat(`+${flipPts}`, x || window.innerWidth / 2, (y || window.innerHeight / 2) + 18);
      SoundFX.cardFlip();
      scheduleShopIfCleared();
    }
  }

  function moveCardsTo(zone, col, idx, destType, destKey, x, y) {
    if (state.roundCleared || state.phase !== "play") return false;
    const src = zone === "waste" ? state.waste : zone === "foundation" ? state.foundations[col] : state.tableau[col];
    const cards = zone === "tableau" ? src.slice(idx) : src.slice(-1);
    if (!cards.length || cards.some((c) => c.chained) || !tutAllows("card", cards[0].id)) return false;
    const lead = cards[0];
    x = x || window.innerWidth / 2; y = y || window.innerHeight / 2;
    const take = () => { if (zone === "tableau") { src.splice(idx); flipTopIfNeeded(col, x, y); } else src.pop(); };

    if (destType === "foundation") {
      if (zone === "foundation" || cards.length !== 1 || !canStackFoundation(lead, destKey)) return false;
      saveHistory(); take();
      state.foundations[destKey].push(lead);
      SoundFX.foundation();
      const fr = el.foundations.querySelector(`[data-suit="${destKey}"]`).getBoundingClientRect(), fx = fr.left + fr.width / 2, fy = fr.top + fr.height / 2;
      VFX.magicRing(fx, fy, "#ffe082", 64, 24);
      VFX.burst(fx, fy, { count: 16, speed: 4.4, size: 4.2, shape: "star", colors: ["#ffe58f", "#ffd166", "#ffffff"] });
      if (!lead.fs) { // 문양 칸 점수는 카드마다 라운드에 한 번
        lead.fs = true; state.coins += 1; addUltCharge(20);
        let base = 45;
        if (zone === "waste" && hasRelic("velvet_glove")) { base += 16; pulseRelic("velvet_glove"); }
        addScore(base, fx, fy, lead, true);
      }
      render();
      return true;
    }

    if (zone === "tableau" && col === destKey) return false;
    const dest = state.tableau[destKey], top = dest[dest.length - 1];
    if (!canStackTableau(lead, top)) return false;
    saveHistory();
    if (!fitsTableau(lead, top)) {
      state.omniMoveReady = false;
      VFX.burst(x, y, { count: 24, speed: 5.5, shape: "wind", gravity: 0, colors: ["#82e0ff", "#ffe680", "#ffffff"] });
    }
    if (top && top.chained) shatterChain(top, x, y);
    take();
    dest.push(...cards);
    SoundFX.cardPlace(cards.length);
    // 줄 사이를 왕복해 점수를 불리지 못하게, 카드마다 라운드에 한 번만 점수
    const fresh = zone === "foundation" ? [] : cards.filter((c) => !c.ts);
    if (fresh.length) {
      fresh.forEach((c) => { c.ts = true; });
      addUltCharge(10 + fresh.length * 3);
      let base = 18 * fresh.length;
      if (zone === "waste" && hasRelic("velvet_glove")) { base += 16; pulseRelic("velvet_glove"); }
      if (cards.length >= 2 && hasRelic("clockwork_gear")) { base += 24; pulseRelic("clockwork_gear"); }
      addScore(base, x, y, lead, false);
    }
    render();
    return true;
  }

  function tryAutoMove(zone, col, idx, ev) {
    const cards = zone === "waste" ? (state.waste.length ? [state.waste[state.waste.length - 1]] : []) : state.tableau[col].slice(idx);
    if (!cards.length) return false;
    const lead = cards[0];
    const rect = ev?.currentTarget?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top : window.innerHeight / 2;

    if (cards.length === 1 && moveCardsTo(zone, col, idx, "foundation", lead.suit, x, y)) return true;
    // Prefer non-empty destination columns first, then empty columns
    const order = [];
    for (let c = 0; c < 7; c++) if (state.tableau[c].length) order.push(c);
    for (let c = 0; c < 7; c++) if (!state.tableau[c].length) order.push(c);

    for (const c of order) {
      if (zone === "tableau" && c === col) continue;
      if (!state.tableau[c].length && zone === "tableau" && idx === 0) continue;
      if (fitsTableau(lead, state.tableau[c][state.tableau[c].length - 1]) && moveCardsTo(zone, col, idx, "tableau", c, x, y)) return true;
    }
    if (state.omniMoveReady) toast("원하는 줄로 끌어다 놓으세요");
    const n = ev?.currentTarget;
    n?.animate?.([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 180 });
    SoundFX.error();
    return false;
  }

  function countFoundationMoves() {
    let cnt = 0;
    if (state.waste.length) {
      const w = state.waste[state.waste.length - 1];
      if (canStackFoundation(w, w.suit)) cnt++;
    }
    for (let c = 0; c < 7; c++) {
      const pile = state.tableau[c];
      if (pile.length && pile[pile.length - 1].faceUp && !pile[pile.length - 1].chained) {
        const top = pile[pile.length - 1];
        if (canStackFoundation(top, top.suit)) cnt++;
      }
    }
    return cnt;
  }

  function stepOneFoundationMove() {
    if (state.roundCleared) return false;
    if (state.waste.length) {
      const w = state.waste[state.waste.length - 1];
      if (canStackFoundation(w, w.suit)) {
        const rect = el.wasteSlot.getBoundingClientRect();
        return moveCardsTo("waste", -1, state.waste.length - 1, "foundation", w.suit, rect.left + rect.width / 2, rect.top);
      }
    }
    for (let c = 0; c < 7; c++) {
      const pile = state.tableau[c];
      if (pile.length && pile[pile.length - 1].faceUp && !pile[pile.length - 1].chained) {
        const top = pile[pile.length - 1];
        if (canStackFoundation(top, top.suit)) {
          const colEl = el.tableau.children[c];
          const rect = colEl ? colEl.getBoundingClientRect() : { left: window.innerWidth / 2, width: 0, top: window.innerHeight / 2 };
          return moveCardsTo("tableau", c, pile.length - 1, "foundation", top.suit, rect.left + rect.width / 2, rect.top + 40);
        }
      }
    }
    return false;
  }

  function runAutoFinish() {
    if (state.phase !== "play" || state.tutorial || dragLive) return;
    if (state.autoFinishTimer) {
      clearInterval(state.autoFinishTimer);
      state.autoFinishTimer = null;
      return;
    }
    if (!stepOneFoundationMove()) {
      SoundFX.error();
      return;
    }
    state.autoFinishTimer = setInterval(() => {
      if (dragLive) return; // 카드를 끄는 동안은 기다림
      if (state.roundCleared || !stepOneFoundationMove()) {
        clearInterval(state.autoFinishTimer);
        state.autoFinishTimer = null;
      }
    }, 230 / state.speed);
  }

  // Real productive move / deadlock detector
  function getReachableWasteCards() {
    const reachable = [];
    if (state.waste.length) reachable.push(state.waste[state.waste.length - 1]);
    // Cards still in current stock pass
    if (state.stock.length) {
      for (let remain = state.stock.length; remain > 0; remain -= state.drawMode) {
        const nextIdx = Math.max(0, remain - state.drawMode);
        reachable.push(state.stock[nextIdx]);
      }
    }
    // Next refill pass if refills remain
    const canRefill = state.bossGimmick?.id !== "stock_limit" || state.refillsLeft > 0;
    if (canRefill && (state.waste.length + state.stock.length) > 0) {
      // Order from top-to-drawn in full cycle: current waste[0..end] followed by stock[end..0]
      const fullOrder = [...state.waste, ...[...state.stock].reverse()];
      for (let idx = state.drawMode - 1; idx < fullOrder.length; idx += state.drawMode) {
        reachable.push(fullOrder[idx]);
      }
      if (fullOrder.length % state.drawMode !== 0) {
        reachable.push(fullOrder[fullOrder.length - 1]);
      }
    }
    return reachable;
  }

  // 문양 칸의 카드를 줄로 내리면 다른 카드를 놓을 수 있는지
  function findUnbank() {
    const waste = getReachableWasteCards().filter(Boolean);
    for (const k of SUITS) {
      const f = state.foundations[k][state.foundations[k].length - 1]; if (!f) continue;
      for (let d = 0; d < 7; d++) {
        const dest = state.tableau[d]; if (!dest.length || !fitsTableau(f, dest[dest.length - 1])) continue;
        if (waste.some((c) => fitsTableau(c, f))) return { card: f, col: d };
        for (let c = 0; c < 7; c++) {
          const pile = state.tableau[c]; if (c === d) continue;
          for (let i = 0; i < pile.length; i++) if (pile[i].faceUp && !pile.slice(i).some((q) => q.chained) && (i === 0 || !pile[i - 1].faceUp) && fitsTableau(pile[i], f)) return { card: f, col: d };
        }
      }
    }
    return null;
  }
  // 필살기 · 물약 · 날개로 차례가 어긋난 줄: 위를 치우면 아래 카드에 놓을 것이 있는지
  function opensParent(c, i) {
    const pile = state.tableau[c], under = pile[i - 1];
    if (!under?.faceUp || fitsTableau(pile[i], under)) return false;
    return getReachableWasteCards().some((w) => w && fitsTableau(w, under)) || state.tableau.some((t, k) => k !== c && t.some((q, j) => q.faceUp && !t.slice(j).some((z) => z.chained) && (j === 0 || !t[j - 1].faceUp) && fitsTableau(q, under)));
  }
  function hasProductiveMove() {
    const canPlaySingle = (card) => {
      if (canStackFoundation(card, card.suit)) return true;
      for (let c = 0; c < 7; c++) {
        const dest = state.tableau[c];
        if (canStackTableau(card, dest[dest.length - 1])) return true;
      }
      return false;
    };

    for (const wc of getReachableWasteCards()) {
      if (wc && canPlaySingle(wc)) return true;
    }

    for (let c = 0; c < 7; c++) {
      const pile = state.tableau[c];
      for (let i = 0; i < pile.length; i++) {
        if (!pile[i].faceUp) continue;
        if (pile.slice(i).some((cd) => cd.chained)) continue;
        const lead = pile[i];
        const isTop = i === pile.length - 1;
        if (isTop && canStackFoundation(lead, lead.suit)) return true;

        const revealsFaceDown = i > 0 && !pile[i - 1].faceUp;
        const freesParentForFoundation = i > 0 && pile[i - 1].faceUp && canStackFoundation(pile[i - 1], pile[i - 1].suit);
        const emptiesColumn = i === 0;

        for (let destCol = 0; destCol < 7; destCol++) {
          if (destCol === c) continue;
          const dest = state.tableau[destCol];
          if (!canStackTableau(lead, dest[dest.length - 1])) continue;
          if (revealsFaceDown || freesParentForFoundation || opensParent(c, i)) return true;
          if (emptiesColumn && dest.length > 0) return true;
        }
      }
    }
    return !!findUnbank();
  }



  function applyPotionToCard(card, targetDomEl) {
    const p = state.potions[state.activePotionIndex];
    if (!p) return;
    saveHistory();
    const rect = targetDomEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.42;
    if (card.chained) shatterChain(card, cx, cy);

    if (p.id === "color_flip") {
      card.suit = SUIT_COLOR[card.suit] === "red" ? "S" : "H";
      SoundFX.potion("alchemy");
      VFX.magicRing(cx, cy, "#ff6b8b", 82, 30);
      VFX.burst(cx, cy, { count: 28, speed: 5, shape: "star", colors: ["#ff5e7e", "#9b72ff", "#ffffff"] });
    } else if (p.id === "suit_cycle") {
      card.suit = SUITS[(SUITS.indexOf(card.suit) + 1) % SUITS.length];
      SoundFX.potion("scroll");
      VFX.magicRing(cx, cy, "#7be8ff", 84, 30);
      VFX.burst(cx, cy, { count: 26, speed: 4.8, shape: "star", colors: ["#ff6b6b", "#ffd166", "#7be8ff", "#8ef0c0"] });
    } else if (p.id === "rank_up") {
      card.rank = card.rank === 13 ? 1 : card.rank + 1;
      SoundFX.potion("alchemy");
      VFX.magicRing(cx, cy, "#8ef0c0", 78, 28);
      VFX.burst(cx, cy, { count: 26, speed: 5.2, spread: "up", shape: "star", colors: ["#8ef0c0", "#ffe680", "#ffffff"] });
    } else if (p.id === "enchant_foil") {
      card.enchant = "foil";
      SoundFX.potion("enchant");
      VFX.lightPillar(cx, "rgba(130, 224, 255, 0.75)", 76, 36);
      VFX.magicRing(cx, cy, "#82e0ff", 96, 34);
      VFX.burst(cx, cy, { count: 34, speed: 5.8, shape: "star", colors: ["#82e0ff", "#ffffff", "#c8f4ff"] });
      VFX.flash("rgba(130, 224, 255, 0.32)");
    } else if (p.id === "enchant_gold") {
      card.enchant = "gold";
      SoundFX.potion("enchant");
      VFX.lightPillar(cx, "rgba(255, 212, 96, 0.78)", 76, 36);
      VFX.magicRing(cx, cy, "#ffd866", 96, 34);
      VFX.burst(cx, cy, { count: 32, speed: 5.6, shape: "coin", colors: ["#ffd866", "#ffb833", "#fff4b8"] });
      VFX.flash("rgba(255, 212, 96, 0.32)");
    } else if (p.id === "enchant_chain") {
      card.enchant = "chain";
      SoundFX.potion("enchant");
      VFX.lightPillar(cx, "rgba(255, 110, 156, 0.78)", 76, 36);
      VFX.magicRing(cx, cy, "#ff6e9c", 96, 34);
      VFX.burst(cx, cy, { count: 34, speed: 5.8, shape: "star", colors: ["#ff6e9c", "#ffb86c", "#ffffff"] });
      VFX.flash("rgba(255, 110, 156, 0.3)");
    }

    syncCardToMaster(card);
    const poppedId = card.id;
    state.potions.splice(state.activePotionIndex, 1);
    state.activePotionIndex = -1;
    el.potionBanner.classList.add("hidden");
    addUltCharge(15);
    toast(`${p.icon} ${p.name}`, 1500);
    render();
    const newCardNode = document.querySelector(`[data-card-id="${poppedId}"]`);
    if (newCardNode) newCardNode.classList.add("skill-pop");
  }

  function executeInstantPotion(idx) {
    const p = state.potions[idx];
    if (!p) return;
    if (p.id === "omni_wing" && state.omniMoveReady) { SoundFX.error(); return toast("천공의 날개를 이미 펼쳤습니다"); }
    if (p.id === "deck_shuffle" && state.stock.length < 2 && state.bossGimmick?.id !== "stock_limit") { SoundFX.error(); return toast("섞을 덱이 없습니다. 덱을 다시 채운 뒤 쓰세요"); }
    saveHistory();
    if (p.id === "deck_shuffle") {
      state.shuffleCount += 1;
      const rng = makeRng(`${state.seed}:shuf:${state.round}:${state.shuffleCount}`);
      shuffleWithRng(state.stock, rng);
      if (state.bossGimmick?.id === "stock_limit") state.refillsLeft += 1;
      state.potions.splice(idx, 1);
      SoundFX.potion("scroll");
      const sr = el.stockSlot.getBoundingClientRect();
      const sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
      VFX.magicRing(sx, sy, "#8ef0c0", 90, 30);
      VFX.burst(sx, sy, { count: 30, speed: 6, shape: "wind", gravity: 0, colors: ["#8ef0c0", "#b8ffe0", "#7be8ff"] });
      addUltCharge(15);
      SoundFX.shuffle(); toast("남은 덱을 다시 섞었습니다");
      render();
      return;
    }
    if (p.id === "gold_transmute") {
      state.coins += 12;
      state.potions.splice(idx, 1);
      SoundFX.potion("enchant");
      SoundFX.coin();
      const cx = window.innerWidth / 2, cy = window.innerHeight * 0.42;
      VFX.magicRing(cx, cy, "#ffd866", 92, 30);
      VFX.burst(cx, cy, { count: 32, speed: 6.2, shape: "coin", colors: ["#ffd866", "#ffb732", "#fff3b0"] });
      VFX.flash("rgba(255, 212, 96, 0.28)");
      addUltCharge(15);
      spawnFloat("금화 +12", cx, cy, true);
      render();
      return;
    }
    if (p.id === "omni_wing") {
      state.omniMoveReady = true;
      state.potions.splice(idx, 1);
      SoundFX.potion("scroll");
      const cx = window.innerWidth / 2, cy = window.innerHeight * 0.38;
      VFX.magicRing(cx, cy, "#82e0ff", 96, 30);
      VFX.burst(cx, cy, { count: 30, speed: 6, shape: "wind", gravity: 0, colors: ["#82e0ff", "#ffe680", "#ffffff"] });
      addUltCharge(15);
      toast("다음 한 번은 아무 줄에나 놓을 수 있습니다. 카드를 끌어 놓으세요", 3000);
      render();
    }
  }

  // ==================== 4 Hero Ultimate Finishers (필살기) ====================
  function triggerUltimate() {
    if (state.roundCleared || state.phase !== "play" || dragLive || !tutAllows("ult")) return;
    const hero = getCurrentHero();
    if (state.ultCharge < 100) {
      openInspector(
        hero.ultName,
        `${hero.ultDesc}. 점수를 내면 게이지가 찹니다. 지금 ${Math.floor(state.ultCharge)}%.`,
        null,
        null,
        null
      );
      return;
    }

    closeInspector();
    saveHistory();
    state.ultCharge = 0;
    unlockAchievement("ult_cast");
    SoundFX.ultimateCast?.(hero.id);
    // Hero Ultimate shatters any active boss chains on the board!
    state.tableau.forEach((pile) => pile.forEach((c) => {
      if (c.chained) shatterChain(c, window.innerWidth / 2, window.innerHeight * 0.45);
    }));
    VFX.cutin({
      portrait: hero.portrait,
      tag: hero.name,
      title: hero.ultName,
      quote: hero.ultQuote,
      isBoss: false
    });

    const W = window.innerWidth, H = window.innerHeight;
    el.app.classList.remove("shake");
    void el.app.offsetWidth;
    el.app.classList.add("shake");

    if (hero.id === "pinkle") {
      // Super Alchemy Explosion: Enchant up to 3 face-up cards + 6 coins + score burst
      VFX.flash("rgba(255, 200, 80, 0.5)");
      const candidates = [];
      state.tableau.forEach((pile, cIdx) => {
        pile.forEach((card) => { if (card.faceUp) candidates.push({ card, cIdx }); });
      });
      if (state.waste.length) candidates.push({ card: state.waste[state.waste.length - 1], cIdx: -1 });
      const rng = makeRng(`${state.seed}:ult:${state.round}:${state.score}`);
      shuffleWithRng(candidates, rng);
      const picked = candidates.filter((q) => !q.card.enchant).slice(0, 3); // 이미 강화한 카드는 그대로
      picked.forEach((item, i) => {
        item.card.enchant = i % 2 === 0 ? "foil" : "gold";
        syncCardToMaster(item.card);
        const fxX = W * (0.25 + i * 0.25), fxY = H * 0.48;
        setTimeout(() => {
          VFX.magicRing(fxX, fxY, i % 2 === 0 ? "#82e0ff" : "#ffd866", 105, 34);
          VFX.burst(fxX, fxY, { count: 34, speed: 6.5, shape: "star", colors: ["#ff6b8b", "#ffd866", "#82e0ff", "#8ef0c0"] });
        }, i * 110);
      });
      state.coins += 6;
      addScore(110, W / 2, H * 0.44, null, false);
    } else if (hero.id === "sky") {
      // Sky Airship Broadside: Force-flip up to 3 face-down tableau cards + Combo +1.5
      VFX.flash("rgba(255, 226, 130, 0.48)");
      const hiddenCards = [];
      state.tableau.forEach((pile, colIdx) => {
        for (let i = pile.length - 1; i >= 0; i--) {
          if (!pile[i].faceUp) { hiddenCards.push({ card: pile[i], colIdx }); break; }
        }
      });
      const targets = hiddenCards.slice(0, 3);
      targets.forEach((t, i) => {
        t.card.faceUp = true;
        const colNode = el.tableau.children[t.colIdx];
        const cr = colNode ? colNode.getBoundingClientRect() : { left: W * (0.2 + i * 0.25), width: 60, top: H * 0.45 };
        const tx = cr.left + cr.width / 2, ty = cr.top + 48;
        setTimeout(() => {
          VFX.slashBeam(tx - 140, -20, tx, ty, "#ffd866", 24);
          VFX.magicRing(tx, ty, "#ffd866", 88, 28);
          VFX.burst(tx, ty, { count: 28, speed: 5.8, shape: "star", colors: ["#ffd866", "#ff9248", "#ffffff"] });
        }, i * 110);
      });
      state.combo = Math.min(5, +(state.combo + 1.5).toFixed(1));
      addScore(95 + targets.length * 25, W / 2, H * 0.44, null, false);
    } else if (hero.id === "serafina") {
      // Dawn Cathedral Sanctuary: Combo instantly x5.0 + random potion + +1 refill
      VFX.flash("rgba(255, 244, 185, 0.55)");
      [0.2, 0.4, 0.6, 0.8].forEach((ratio, i) => {
        setTimeout(() => {
          VFX.lightPillar(W * ratio, "rgba(255, 232, 145, 0.82)", 88, 42);
          VFX.burst(W * ratio, H * 0.52, { count: 22, speed: 4.8, spread: "up", shape: "star", colors: ["#fff6cc", "#ffd866", "#9ef8d2"] });
        }, i * 80);
      });
      state.combo = 5.0;
      if (state.bossGimmick?.id === "stock_limit") state.refillsLeft += 2;
      const rng = makeRng(`${state.seed}:sera:${state.round}:${state.score}`);
      const gift = { ...POTION_POOL[Math.floor(rng() * POTION_POOL.length)] };
      discover(gift.id);
      state.potions.push(gift);
      addScore(85, W / 2, H * 0.44, null, false);
    } else {
      // Karon Soul Slash: Slice across screen & transmute up to 2 top tableau cards to exact Foundation rank & absorb!
      VFX.flash("rgba(125, 220, 255, 0.48)");
      VFX.slashBeam(W * 0.08, H * 0.78, W * 0.92, H * 0.2, "#7be8ff", 30);
      VFX.slashBeam(W * 0.15, H * 0.24, W * 0.85, H * 0.74, "#b482ff", 28);
      VFX.burst(W / 2, H * 0.46, { count: 42, speed: 7, shape: "star", colors: ["#7be8ff", "#b482ff", "#ffffff"] });

      let absorbed = 0;
      for (let c = 0; c < 7 && absorbed < 2; c++) {
        const pile = state.tableau[c];
        if (!pile.length) continue;
        const top = pile[pile.length - 1];
        const fPile = state.foundations[top.suit];
        const neededRank = fPile.length + 1;
        if (neededRank <= 13) {
          top.rank = neededRank;
          top.faceUp = true;
          syncCardToMaster(top);
          pile.pop();
          flipTopIfNeeded(c, W / 2, H * 0.48);
          top.fs = true;
          fPile.push(top);
          state.coins += 1;
          const fSlot = el.foundations.querySelector(`[data-suit="${top.suit}"]`);
          if (fSlot) {
            const fr = fSlot.getBoundingClientRect();
            VFX.magicRing(fr.left + fr.width / 2, fr.top + fr.height / 2, "#7be8ff", 74, 28);
          }
          absorbed++;
        }
      }
      addScore(90 + absorbed * 45, W / 2, H * 0.44, null, true);
    }

    render();
  }

  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  // ==================== 화면 배치 (웹 · 폰 세로 · 폰 가로) ====================
  const app = el.app;
  const L = { name: "", cw: 0, ch: 0, idx: 0, up: 0, down: 0, minUp: 0, minDown: 0 };
  function layout() {
    const W = window.innerWidth, H = window.innerHeight;
    L.name = H > W ? "port" : H <= 540 || W < 960 ? "land" : "web";
    app.dataset.layout = L.name;
    const css = getComputedStyle(el.game), px = (k) => parseFloat(css[k]) || 0;
    const w = W - px("paddingLeft") - px("paddingRight");
    if (L.name === "web") {
      const rail = document.querySelector(".side-a").offsetWidth, gap = Math.max(8, Math.min(18, W * 0.01));
      L.cw = Math.min((W - rail * 2 - 28 - gap * 6) / 7, (H - 52) / 4.4, 176);
      L.ch = L.cw * 1.42; L.idx = L.cw * 0.27; L.up = L.ch * 0.25; L.down = L.ch * 0.1;
    } else if (L.name === "port") {
      L.cw = Math.min((W - 12 - 30) / 7, H * 0.115);
      L.ch = L.cw * 1.6; L.idx = L.cw * 0.41; L.up = L.idx * 1.62; L.down = L.ch * 0.14;
    } else {
      L.cw = Math.min((w - 76) / 11, (H - 176) / 2.8, 120);
      L.ch = L.cw * 1.4; L.idx = L.cw * 0.34; L.up = L.idx * 1.35; L.down = L.ch * 0.1;
    }
    L.cw = Math.floor(L.cw); L.ch = Math.floor(L.ch); L.idx = Math.floor(L.idx);
    L.minUp = L.idx * 1.04; L.minDown = 4;
    const st = app.style;
    st.setProperty("--cw", L.cw + "px"); st.setProperty("--ch", L.ch + "px"); st.setProperty("--idx", L.idx + "px");
    st.setProperty("--r", Math.max(5, Math.round(L.cw * 0.08)) + "px");
  }
  // 줄이 길어지면 겹치는 간격을 줄여 화면 안에 다 보이게 함
  function pileTops(pile, availH) {
    const n = pile.length, downs = pile.slice(0, n - 1).filter((c) => !c.faceUp).length, ups = n - 1 - downs;
    const room = availH - L.ch - 4;
    let up = L.up, down = L.down;
    const need = () => ups * up + downs * down;
    if (n > 1 && need() > room) down = Math.max(L.minDown, downs ? (room - ups * up) / downs : down);
    if (n > 1 && need() > room) up = Math.max(8, ups ? (room - downs * down) / ups : up);
    let y = 0;
    const tops = pile.map((c) => { const t = y; y += c.faceUp ? up : down; return t; });
    tops.idx = ups && up < L.minUp ? Math.max(11, Math.floor(up / 1.14)) : 0; // 아주 긴 줄은 숫자도 함께 줄여 안 가리게
    return tops;
  }

  // ==================== 창 ====================
  const MODALS = ["menuModal", "setModal", "helpModal", "deckModal", "codexModal", "rankModal", "starterModal", "shopModal", "routeModal", "victoryModal", "endModal", "recordModal"];
  const isOpen = (id) => !el[id].classList.contains("hidden");
  const anyOpen = () => MODALS.some(isOpen);
  // 화면이 바뀐 직후에 이어서 눌린 것은 버림: 두 번 빠르게 누르면 다음 화면의 단추까지 눌렸음
  let shownAt = -1000;
  const fresh = () => { shownAt = performance.now(); };
  window.addEventListener("click", (e) => { if (e.detail && e.timeStamp < shownAt + 350 && e.target.closest?.(".modal")) { e.stopPropagation(); e.preventDefault(); } }, true);
  function openM(id, quiet) {
    closeInspector(); fresh();
    el[id].classList.remove("hidden");
    app.appendChild(el[id]); // 나중에 연 창이 위로
    const box = el[id].firstElementChild; box.scrollTop = 0;
    if (!quiet) SoundFX.uiOpen();
  }
  function closeM(id) { if (isOpen(id)) { el[id].classList.add("hidden"); SoundFX.uiClose(); } }
  const openers = {
    codex: () => { renderCodex(); openM("codexModal"); },
    help: () => openM("helpModal"),
    set: () => { renderSettings(); openM("setModal"); },
    rank: () => { openM("rankModal"); showRank(DIFFS[state.phase === "title" ? saveData.diff : state.diff].board); }
  };

  // ==================== 물약 ====================
  function cancelPotion() { state.activePotionIndex = -1; el.potionBanner.classList.add("hidden"); }
  function usePotion(idx) {
    const p = state.potions[idx];
    if (!p || state.roundCleared) return;
    closeInspector(); SoundFX.uiTap();
    if (state.activePotionIndex === idx) { cancelPotion(); render(); return; }
    cancelPotion();
    openInspector(`${p.icon} ${p.name}`, p.desc, p.instant ? "사용하기" : "카드 고르기", "main", () => {
      if (p.instant) return executeInstantPotion(idx);
      state.activePotionIndex = idx;
      el.potionBannerText.textContent = `${p.icon} ${p.name}: 카드를 누르세요`;
      el.potionBanner.classList.remove("hidden");
      render();
    });
    render();
  }

  // ==================== 카드 끌기 · 누르기 ====================
  function clearDropHighlights() { document.querySelectorAll(".drop-valid").forEach((n) => n.classList.remove("drop-valid")); }
  function dropTargets(lead, single, zone, srcCol) {
    const out = [];
    if (single && zone !== "foundation") SUITS.forEach((s) => { if (canStackFoundation(lead, s)) out.push({ type: "foundation", key: s, node: el.foundations.querySelector(`[data-suit="${s}"]`) }); });
    for (let c = 0; c < 7; c++) {
      if (zone === "tableau" && c === srcCol) continue;
      const d = state.tableau[c];
      if (canStackTableau(lead, d[d.length - 1])) out.push({ type: "tableau", key: c, node: el.tableau.children[c] });
    }
    return out;
  }
  let dragLive = false;
  function attachCardInteractions(d, card, zone, col, idx) {
    let sx = 0, sy = 0, drag = false, pid = null, nodes = [], targets = [], ghostZ = null;
    const reset = (back) => {
      nodes.forEach((n) => {
        n.classList.remove("dragging"); n.style.zIndex = "";
        if (back && n.style.transform && n.animate) n.animate([{ transform: n.style.transform }, { transform: "none" }], { duration: 170, easing: "ease-out" });
        n.style.transform = "";
      });
      clearDropHighlights(); pid = null; drag = false; dragLive = false; nodes = [];
    };
    d.addEventListener("pointerdown", (e) => {
      if (e.button || (pid !== null && state.activePotionIndex < 0) || dragLive || state.roundCleared) return;
      closeInspector();
      pid = e.pointerId; sx = e.clientX; sy = e.clientY; drag = false;
      if (state.activePotionIndex >= 0) { try { d.setPointerCapture(pid); } catch (_) {} return; }
      const sib = zone === "tableau" ? [...d.parentElement.querySelectorAll(".card")] : [d];
      nodes = zone === "tableau" ? sib.slice(sib.indexOf(d)) : [d];
      try { d.setPointerCapture(pid); } catch (_) {}
    });
    d.addEventListener("pointermove", (e) => {
      if (pid !== e.pointerId || state.activePotionIndex >= 0 || !d.isConnected || (dragLive && !drag)) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!drag) {
        if (Math.hypot(dx, dy) < 8) return;
        if (nodes.length > 1 ? state.tableau[col].slice(idx).some((c) => c.chained) : card.chained) return;
        drag = dragLive = true; SoundFX.cardPick();
        nodes.forEach((n, i) => { n.getAnimations?.().forEach((a) => a.cancel()); n.classList.add("dragging"); n.style.zIndex = 500 + i; });
        targets = dropTargets(card, nodes.length === 1, zone, col);
        targets.forEach((t) => t.node.classList.add("drop-valid"));
      }
      nodes.forEach((n) => { n.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`; });
    });
    d.addEventListener("pointercancel", () => reset(true));
    d.addEventListener("pointerup", (e) => {
      if (pid !== e.pointerId) return;
      if (!d.isConnected) { pid = null; return; }
      if (state.activePotionIndex >= 0) {
        pid = null; const q = d.getBoundingClientRect();
        if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) return; // 손을 밖에서 떼면 취소
        if (zone === "foundation") { SoundFX.error(); return toast("문양 칸에 올린 카드에는 쓸 수 없습니다"); }
        applyPotionToCard(card, d); return;
      }
      if (!drag) {
        if (dragLive) { pid = null; nodes = []; return; } // 다른 손가락이 카드를 끄는 중
        reset();
        if (card.chained) return chainInfo(card, d);
        if (zone !== "foundation") tryAutoMove(zone, col, idx, { currentTarget: d });
        return;
      }
      // 손가락 위치가 아니라 카드가 가장 많이 겹친 곳에 놓음
      const r = d.getBoundingClientRect();
      let best = null, bestA = 0;
      targets.forEach((t) => {
        const q = t.node.getBoundingClientRect(), bottom = t.type === "tableau" ? window.innerHeight : q.bottom;
        const a = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)) * Math.max(0, Math.min(r.bottom, bottom) - Math.max(r.top, q.top));
        if (a > bestA) { bestA = a; best = t; }
      });
      if (best && bestA > r.width * r.height * 0.12) {
        const q = best.node.getBoundingClientRect();
        clearDropHighlights(); pid = null; dragLive = false;
        if (moveCardsTo(zone, col, idx, best.type, best.key, q.left + q.width / 2, r.top + 20)) return;
      }
      reset(true); SoundFX.cardPlace();
    });
  }
  function chainInfo(card, node) {
    const r = node.getBoundingClientRect(), can = state.coins >= 3;
    openInspector("사슬에 묶인 카드", "위에 다른 카드를 놓거나 필살기, 물약, 금화 3개로 풀 수 있습니다.", can ? "금화 3개로 풀기" : null, "main", can ? () => {
      if (!card.chained || state.coins < 3 || state.roundCleared || !node.isConnected) return SoundFX.error();
      saveHistory(); state.coins -= 3; shatterChain(card, r.left + r.width / 2, r.top + r.height / 2); render();
    } : null);
  }

  function createCardEl(card, zone, col, idx, interactive = true) {
    const d = document.createElement("div");
    d.className = `card ${card.faceUp ? `${SUIT_COLOR[card.suit]} suit-${card.suit}` : "face-down"}`;
    d.dataset.cardId = card.id;
    if (!card.faceUp) return d;
    if (card.enchant) d.classList.add(`enchant-${card.enchant}`);
    if (card.chained) d.classList.add("chained");
    if (state.activePotionIndex >= 0 && interactive && zone !== "foundation") d.classList.add("target");
    const r = rankStr(card.rank), s = SUIT_SYMBOL[card.suit], royal = ROYAL_PORTRAITS[card.suit]?.[card.rank];
    const badge = { foil: ["", "×2"], gold: ["gold", "+2"], chain: ["chain", "×1.6"] }[card.enchant];
    d.innerHTML = `<div class="idx">${r}<s>${s}</s></div>` + (badge ? `<span class="badge ${badge[0]}">${badge[1]}</span>` : "") +
      (royal ? `<div class="court" data-s="${s}" style="background-image:url(assets/portraits/${royal.img})"></div>` : `<div class="pip">${s}</div>`);
    if (royal && L.name === "web") d.title = royal.title;
    if (interactive) attachCardInteractions(d, card, zone, col, idx);
    return d;
  }

  // ==================== 그리기 ====================
  function renderRelics() {
    el.relicCount.textContent = `${state.relics.length}/${state.maxRelics}`;
    el.relicSlots.innerHTML = "";
    state.relics.forEach((r, idx) => {
      const b = document.createElement("button"), sell = Math.max(1, Math.floor((r.cost || 10) / 2));
      b.className = `relic-chip rarity-${r.rarity || "common"}`; b.dataset.relic = r.id;
      b.innerHTML = `<i>${r.icon}</i><span>${r.name}</span>`; b.setAttribute("aria-label", r.name); b.title = r.name;
      const extra = r.id === "growing_seed" ? ` (지금 +${state.seedBonus}점)` : "";
      b.onclick = () => { SoundFX.uiTap(); openInspector(`${r.icon} ${r.name}`, r.desc + extra, `금화 ${sell}에 팔기`, "danger", () => {
        saveHistory(); state.relics.splice(idx, 1); state.coins += sell; SoundFX.coin(); render(); syncShop();
      }); };
      el.relicSlots.appendChild(b);
    });
    for (let i = state.relics.length; i < state.maxRelics; i++) { const e = document.createElement("div"); e.className = "relic-empty"; el.relicSlots.appendChild(e); }
    const syn = getActiveSynergies();
    el.synergyRow.innerHTML = "";
    el.synergyRow.classList.toggle("hidden", !syn.length);
    if (syn.length) unlockAchievement("synergy_on");
    syn.forEach((s) => {
      const b = document.createElement("button"); b.className = "synergy-chip";
      b.textContent = s.id === "four_gods" ? `${s.name} ${s.count}/4` : s.name;
      b.onclick = () => openInspector(s.name, s.desc);
      el.synergyRow.appendChild(b);
    });
  }
  function renderPotions() {
    el.potionSlots.innerHTML = state.potions.length ? "" : `<span class="none">가진 물약이 없습니다</span>`;
    el.potionSlots.classList.toggle("many", state.potions.length > 4);
    state.potions.forEach((p, i) => {
      const b = document.createElement("button");
      b.className = `potion-btn ${state.activePotionIndex === i ? "active" : ""}`;
      b.innerHTML = `<i>${p.icon}</i><span>${p.name}</span>`; b.setAttribute("aria-label", p.name); b.title = p.name;
      b.onclick = () => usePotion(i);
      el.potionSlots.appendChild(b);
    });
  }
  function renderCodex() {
    el.codexSub.textContent = `업적 ${saveData.achievements.length}/${ACHIEVEMENTS.length}, 발견 ${saveData.discovered.length}/${RELIC_POOL.length + POTION_POOL.length}`;
    const item = (ok, head, body, cls) => `<div class="codex-item ${ok ? cls : "locked"}"><b>${head}</b>${body}</div>`;
    el.codexAchievements.innerHTML = ACHIEVEMENTS.map((a) => item(saveData.achievements.includes(a.id), `${a.icon} ${a.name}`, a.desc, "rarity-legendary")).join("");
    const fill = (pool) => pool.map((i) => { const ok = saveData.discovered.includes(i.id); return item(ok, ok ? `${i.icon} ${i.name}` : "아직 못 찾음", ok ? i.desc : "상점이나 여정에서 얻으면 기록됩니다.", `rarity-${i.rarity || "common"}`); }).join("");
    el.codexRelics.innerHTML = fill(RELIC_POOL); el.codexPotions.innerHTML = fill(POTION_POOL);
  }

  function snapshotRects() {
    const m = new Map();
    el.game.querySelectorAll(".card[data-card-id]").forEach((n) => { const r = n.getBoundingClientRect(); m.set(n.dataset.cardId, { x: r.left + r.width / 2, y: r.top + r.height / 2, down: n.classList.contains("face-down") }); });
    return m;
  }
  function animateFrom(old) {
    if (!el.game.animate) return;
    const ms = 200 / state.speed, sr = el.stockSlot.getBoundingClientRect();
    let z = 0;
    el.game.querySelectorAll(".card[data-card-id]").forEach((n) => {
      const o = old.get(n.dataset.cardId) || (n.parentElement === el.wasteSlot && !n.classList.contains("under") ? { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2, down: true } : null);
      if (!o) return;
      const r = n.getBoundingClientRect(), dx = o.x - r.left - r.width / 2, dy = o.y - r.top - r.height / 2;
      const flip = o.down && !n.classList.contains("face-down"), far = Math.hypot(dx, dy) > 2;
      if (!flip && !far) return;
      n.style.zIndex = 80 + z++;
      const kf = flip ? [{ transform: `translate(${dx}px,${dy}px) scaleX(.05)` }, { transform: "none" }] : [{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }];
      const a = n.animate(kf, { duration: ms, easing: "cubic-bezier(.2,.8,.3,1)" });
      a.onfinish = a.oncancel = () => { if (!n.classList.contains("dragging")) n.style.zIndex = ""; };
    });
  }

  // 100만부터는 만 단위로 줄여 씀. 점수는 내림, 목표는 올림이라 통과한 것처럼 보이지 않음
  const short = (n, up) => (n < 1e6 ? n.toLocaleString() : n < 1e10 ? `${Math[up ? "ceil" : "floor"](n / 1e4).toLocaleString()}만` : `${Math[up ? "ceil" : "floor"](n / 1e8).toLocaleString()}억`);
  function render(opt = {}) {
    if (dragLive) { dragLive = false; clearDropHighlights(); } // 끌던 카드가 새로 그려지므로 끌기를 끝냄
    const old = opt.still ? null : snapshotRects();
    const g = Scene.paint(el.scene, state.round);
    el.roundBadge.textContent = state.tutorial ? "연습" : `${state.round}라운드`;
    el.regionBadge.textContent = g.name;
    app.classList.toggle("boss-on", !!state.bossGimmick);
    el.bossBanner.classList.toggle("hidden", !state.bossGimmick);
    if (state.bossGimmick) {
      const b = state.bossGimmick;
      if (el.bossPortrait.dataset.p !== b.portrait) { el.bossPortrait.src = `assets/portraits/${b.portrait}`; el.bossPortrait.dataset.p = b.portrait; }
      el.bossTitleText.textContent = b.name;
      el.bossDescText.textContent = b.desc + (b.id === "stock_limit" ? ` (남은 횟수 ${state.refillsLeft})` : "");
    }
    el.scoreText.textContent = short(state.score);
    el.targetText.textContent = `/ ${short(state.targetScore, true)}`;
    el.progressFill.style.width = `${Math.min(100, (state.score / state.targetScore) * 100)}%`;
    el.coinText.textContent = state.coins;
    paintCombo();

    const hero = getCurrentHero(), pct = Math.min(100, Math.floor(state.ultCharge));
    if (el.ultAvatar.dataset.p !== hero.portrait) { el.ultAvatar.src = `assets/portraits/${hero.portrait}`; el.ultAvatar.dataset.p = hero.portrait; }
    el.ultName.textContent = hero.ultName;
    el.ultPct.textContent = pct >= 100 ? "필살기!" : `${pct}%`;
    el.ultFill.style.width = `${pct}%`;
    el.ultBtn.classList.toggle("charged", pct >= 100);

    renderRelics(); renderPotions();
    const ready = countFoundationMoves();
    el.autoCount.textContent = ready || ""; el.autoFinishBtn.classList.toggle("ready", ready > 0);
    el.undoBtn.disabled = !state.history.length || !!state.tutorial;
    el.undoBtn.style.opacity = el.undoBtn.disabled ? ".5" : "";

    // 덱
    const canRefill = state.bossGimmick?.id !== "stock_limit" || state.refillsLeft > 0;
    el.stockSlot.classList.toggle("thick", state.stock.length > 4);
    el.stockSlot.innerHTML = state.stock.length ? `<div class="card face-down"></div><span class="stock-n">${state.stock.length}</span>` : `<span class="mark">${state.waste.length ? (canRefill ? "다시<br>뽑기" : "봉인됨") : "없음"}</span>`;
    el.drawCount.textContent = state.stock.length || "";
    // 펼친 카드: 뒤에 있는 카드도 살짝 보임
    el.wasteSlot.innerHTML = "";
    const fan = Math.min(state.drawMode === 3 ? 3 : 2, state.waste.length);
    for (let i = 0; i < fan; i++) {
      const w = state.waste.length - fan + i, top = w === state.waste.length - 1, c = createCardEl(state.waste[w], "waste", -1, w, top);
      if (!top) c.classList.add("under");
      if (state.drawMode === 3) c.style.left = `${-2 + (i - (fan - 1)) * L.cw * (L.name === "land" ? 0.1 : 0.2) + (fan - 1) * L.cw * (L.name === "land" ? 0.05 : 0.16)}px`;
      el.wasteSlot.appendChild(c);
    }
    SUITS.forEach((s) => {
      const slot = el.foundations.querySelector(`[data-suit="${s}"]`), pile = state.foundations[s];
      slot.innerHTML = `<span class="mark">${SUIT_SYMBOL[s]}</span>`;
      pile.slice(-2).forEach((c, i, a) => { const top = i === a.length - 1, n = createCardEl(c, "foundation", s, pile.length - 1, top); if (!top) n.classList.add("under"); slot.appendChild(n); });
    });
    el.tableau.innerHTML = "";
    const availH = el.tableau.clientHeight;
    state.tableau.forEach((pile, ci) => {
      const colEl = document.createElement("div");
      colEl.className = "col"; colEl.dataset.col = ci;
      if (!pile.length) colEl.innerHTML = `<div class="col-empty"></div>`;
      else { const tops = pileTops(pile, availH); if (tops.idx) colEl.style.setProperty("--idx", `${tops.idx}px`); pile.forEach((card, i) => { const n = createCardEl(card, "tableau", ci, i, card.faceUp); n.style.top = `${tops[i]}px`; colEl.appendChild(n); }); }
      el.tableau.appendChild(colEl);
    });
    if (old) animateFrom(old);
    const stuck = !state.tutorial && !state.roundCleared && state.score < state.targetScore && !hasProductiveMove();
    el.deadlockBanner.classList.toggle("hidden", !stuck);
    tutStep();
    saveRun();
  }
  function dealAnimation() {
    if (!el.game.animate) return;
    const sr = el.stockSlot.getBoundingClientRect();
    const order = [];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) { const n = el.tableau.children[c]?.children[r]; if (n && n.classList.contains("card")) order.push(n); }
    order.forEach((n, i) => {
      const q = n.getBoundingClientRect();
      n.animate([{ transform: `translate(${sr.left - q.left}px,${sr.top - q.top}px)`, opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: "none", opacity: 1 }], { duration: 260 / state.speed, delay: (i * 28) / state.speed, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards" });
      SoundFX.dealTick(i);
    });
  }

  // ==================== 상점 ====================
  const getRerollCost = () => (hasRelic("amber_dice") && !state.freeRerollUsed ? 0 : 5);
  function syncShop() {
    const cost = getRerollCost();
    el.shopRerollBtn.textContent = cost ? `새 물건 보기 (금화 ${cost})` : "새 물건 보기 (무료)";
    el.shopCoinText.textContent = state.coins; el.coinText.textContent = state.coins;
    el.shopGrid.querySelectorAll(".purse").forEach((p) => p.classList.toggle("no", +p.dataset.cost > state.coins));
  }
  function openShop() {
    if (state.phase !== "play") return;
    closeInspector(); cancelPotion(); logRound();
    MODALS.forEach((m) => el[m].classList.add("hidden")); // 통과하는 순간 연 메뉴 · 설정이 상점 뒤에 남지 않게
    const h = state.heroId, was = [gearOpen(h, 1), backOpen(h), gearOpen(h, 2)];
    saveData.heroBest[h] = Math.max(saveData.heroBest[h], state.round); persistSave();
    setTimeout(() => {
      const name = getCurrentHero().name.split(" ").pop(), news = [!was[0] && gearOpen(h, 1) && `${name}의 새 시작 짐 ${GEARS[h][0].name}`, !was[1] && backOpen(h) && `카드 뒷면 ${name}`, !was[2] && gearOpen(h, 2) && `${name}의 새 시작 짐 ${GEARS[h][1].name}`].filter(Boolean);
      if (news.length) { SoundFX.award(); toast(`열림: ${news.join(", ")}`, 3600); }
    }, 1500);
    if (state.isBoss) unlockAchievement("first_boss");
    if (state.round === 9 && !state.endlessMode) {
      unlockAchievement("campaign_win");
      saveData.heroWins[state.heroId] = (saveData.heroWins[state.heroId] || 0) + 1;
      persistSave(); state.phase = "victory"; saveRun(); showVictory();
      return;
    }
    enterShop();
  }
  const keepBest = () => { if (state.totalScore > saveData.bestScore) { saveData.bestScore = state.totalScore; persistSave(); } }; // 되돌릴 수 있는 점수는 기록하지 않음
  function logRound() { keepBest(); if (state.log[state.log.length - 1]?.[0] !== state.round) state.log.push([state.round, state.score, state.targetScore]); }
  function showVictory() {
    SoundFX.setBGMMode("victory"); SoundFX.award();
    [0.25, 0.5, 0.75].forEach((x, i) => setTimeout(() => VFX.burst(innerWidth * x, innerHeight * 0.3, { count: 40, speed: 6.8, shape: "star", colors: ["#ffe066", "#8fd4ff", "#ff9d5c"] }), i * 160));
    el.victoryDesc.textContent = `${josa(getCurrentHero().name, "과", "와")} 함께 말라카르의 대초기화를 막아 냈습니다.`;
    el.victoryStats.innerHTML = statHtml([["총점", state.totalScore.toLocaleString()], ["남은 금화", state.coins], ["이 영웅의 승리", `${saveData.heroWins[state.heroId]}번`]]);
    openM("victoryModal", true);
  }
  function enterShop() {
    if (hasRelic("growing_seed")) state.seedBonus += 5;
    saveData.streak += 1; saveData.bestStreak = Math.max(saveData.bestStreak, saveData.streak); persistSave();
    const bonus = 10 + (state.isBoss ? 10 : 0) + (hasRelic("merchant_ring") ? 8 : 0) + (state.vanguardPact ? 18 : 0);
    state.vanguardPact = state.beacon = false; state.coins += bonus; state.lastBonus = bonus;
    if (state.duel) {
      state.duel = false;
      const pool = RELIC_POOL.filter((r) => r.rarity === "rare" && !hasRelic(r.id)), won = pool[Math.floor(makeRng(`${state.seed}:duel:${state.round}`)() * pool.length)];
      if (won && state.relics.length < state.maxRelics) { state.relics.push({ ...won }); discover(won.id); later(() => toast(`결투 승리: ${won.name}`, 3000), 900); }
      else { state.coins += 20; later(() => toast("유물 칸이 가득 차 금화 20개를 받았습니다", 3000), 900); }
    }
    state.freeRerollUsed = false; state.rerollCount = 0; state.shopBought = []; state.shopHad = state.relics.map((r) => r.id); state.phase = "shop";
    SoundFX.roundClear();
    VFX.burst(innerWidth / 2, innerHeight * 0.3, { count: 36, speed: 6, shape: "star", colors: ["#ffd866", "#ffb45e", "#8fd4ff"] });
    showShop();
  }
  function showShop() {
    const rng = makeRng(`${state.seed}:merch:${state.round}`), m = MERCHANTS[Math.floor(rng() * MERCHANTS.length)];
    el.merchantPortrait.src = `assets/portraits/${m.portrait}`; el.merchantName.textContent = m.name;
    el.merchantQuote.textContent = m.quotes[Math.floor(rng() * m.quotes.length)];
    el.shopSub.textContent = `${state.round}라운드 통과, 금화 ${state.lastBonus}개를 받았습니다.`;
    SoundFX.setBGMMode("shop");
    populateShopItems(); syncShop(); openM("shopModal", true); saveRun();
  }
  function populateShopItems() {
    const rng = makeRng(`${state.seed}:shop:${state.round}:${state.rerollCount}`);
    const picks = [
      ...shuffleWithRng(RELIC_POOL.filter((r) => !state.shopHad.includes(r.id)).map((r) => ({ ...r })), rng).slice(0, 2).map((r) => ({ ...r, kind: "relic" })),
      ...shuffleWithRng(POTION_POOL.map((p) => ({ ...p })), rng).slice(0, 2).map((p) => ({ ...p, kind: "potion" }))
    ];
    el.shopGrid.innerHTML = "";
    picks.forEach((item, i) => {
      const sale = state.isBoss && state.rerollCount === 0 && i === 0;
      const cost = sale ? Math.max(5, Math.floor(item.cost * 0.5)) : item.cost;
      const b = document.createElement("button");
      b.className = `shop-item rarity-${item.rarity || "common"} ${state.shopBought.includes(item.id) ? "bought" : ""}`;
      b.innerHTML = `<i>${item.icon}</i><b>${item.name}</b><em>${item.rarity ? RARITY_KR[item.rarity] + " " : ""}${item.type}</em><p>${item.desc}</p>` +
        (sale ? `<span class="tag">전리품 반값</span>` : item.kind === "relic" && wouldTriggerSynergy(item.id) ? `<span class="tag syn">가진 유물과 공명</span>` : "") +
        `<span class="purse" data-cost="${cost}"><img src="assets/fx/coin.webp" alt="금화">${cost}</span>`;
      b.onclick = () => {
        if (b.classList.contains("bought")) return SoundFX.error();
        if (state.coins < cost) { SoundFX.error(); return toast("금화가 부족합니다"); }
        if (item.kind === "relic" && state.relics.length >= state.maxRelics) { SoundFX.error(); return toast("유물 칸이 가득 찼습니다. 가진 유물을 눌러 팔 수 있습니다", 2600); }
        state.coins -= cost; discover(item.id); state.shopBought.push(item.id);
        const { kind, ...own } = item;
        (kind === "relic" ? state.relics : state.potions).push(own);
        SoundFX.coin(); b.classList.add("bought"); renderRelics(); renderPotions(); renderOwned(); syncShop(); saveRun();
      };
      el.shopGrid.appendChild(b);
    });
    renderOwned();
  }
  // 상점 안에서도 가진 유물을 보고 팔 수 있게
  function renderOwned() {
    let row = document.getElementById("shopOwned");
    if (!row) { row = document.createElement("div"); row.id = "shopOwned"; el.shopGrid.after(row); }
    row.innerHTML = state.relics.length ? "<span>가진 유물</span>" : "";
    state.relics.forEach((r) => {
      const b = document.createElement("button"), sell = Math.max(1, Math.floor(r.cost / 2));
      b.className = `relic-chip rarity-${r.rarity}`; b.innerHTML = `<i>${r.icon}</i>`; b.setAttribute("aria-label", r.name);
      b.onclick = () => openInspector(`${r.icon} ${r.name}`, r.desc, `금화 ${sell}에 팔기`, "danger", () => { state.relics = state.relics.filter((q) => q.id !== r.id); state.coins += sell; SoundFX.coin(); renderRelics(); renderOwned(); syncShop(); saveRun(); });
      row.appendChild(b);
    });
  }

  function drawFromStock() {
    if (state.phase !== "play" || state.roundCleared || dragLive || !tutAllows("draw")) return;
    closeInspector();
    if (state.stock.length) {
      saveHistory();
      for (let i = 0, n = Math.min(state.drawMode, state.stock.length); i < n; i++) { const c = state.stock.pop(); c.faceUp = true; state.waste.push(c); }
      SoundFX.cardFlip(); render();
    } else if (state.waste.length) {
      if (state.bossGimmick?.id === "stock_limit" && state.refillsLeft <= 0) { SoundFX.error(); return toast("덱이 봉인되어 다시 뽑을 수 없습니다"); }
      saveHistory();
      if (state.bossGimmick?.id === "stock_limit") state.refillsLeft -= 1;
      if (state.bossGimmick?.id === "refill_toll" && state.coins) { toast(`금화 ${Math.min(3, state.coins)}개를 냈습니다`); state.coins = Math.max(0, state.coins - 3); }
      state.stock = [...state.waste].reverse().map((c) => ({ ...c, faceUp: false })); state.waste = [];
      SoundFX.refill(); render({ still: true });
    } else SoundFX.error();
  }

  // ==================== 덱 ====================
  function openDeck() { state.selectedDeckCardId = null; renderDeckPreview(); openM("deckModal"); }
  function renderDeckPreview() {
    const edit = state.phase === "shop";
    el.deckModalSub.textContent = `모두 ${state.masterDeck.length}장, 강화 ${state.masterDeck.filter((c) => c.enchant).length}장, 금화 ${state.coins}개` + (edit ? ". 카드를 눌러 복제하거나 제거하세요." : ". 상점에서 복제하거나 제거할 수 있습니다.");
    const sel = edit && state.masterDeck.find((c) => c.id === state.selectedDeckCardId);
    el.deckActionBar.classList.toggle("hidden", !sel);
    if (sel) { el.deckSelectedLabel.textContent = `${rankStr(sel.rank)}${SUIT_SYMBOL[sel.suit]} 선택`; el.deckCloneBtn.disabled = state.coins < 10; el.deckRemoveBtn.disabled = state.coins < 6 || state.masterDeck.length <= 28; }
    el.deckPreviewGrid.innerHTML = "";
    [...state.masterDeck].sort((a, b) => SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit) || a.rank - b.rank).forEach((c) => {
      const b = document.createElement("button");
      b.className = `deck-chip suit-${c.suit} ${SUIT_COLOR[c.suit]} ${sel && sel.id === c.id ? "selected" : ""}`;
      b.innerHTML = `${rankStr(c.rank)}${SUIT_SYMBOL[c.suit]}${c.enchant ? `<small>${{ foil: "×2", gold: "금화+2", chain: "×1.6" }[c.enchant]}</small>` : ""}`;
      if (edit) b.onclick = () => { state.selectedDeckCardId = sel && sel.id === c.id ? null : c.id; SoundFX.uiTap(); renderDeckPreview(); };
      el.deckPreviewGrid.appendChild(b);
    });
  }
  el.deckCloneBtn.onclick = () => {
    const c = state.masterDeck.find((m) => m.id === state.selectedDeckCardId);
    if (!c || state.coins < 10) return SoundFX.error();
    state.coins -= 10; state.masterDeck.push({ ...c, id: newCardId() });
    SoundFX.coin(); toast(`${rankStr(c.rank)}${SUIT_SYMBOL[c.suit]} 카드를 복제했습니다`); renderDeckPreview(); syncShop(); saveRun();
  };
  el.deckRemoveBtn.onclick = () => {
    const c = state.masterDeck.find((m) => m.id === state.selectedDeckCardId);
    if (!c || state.coins < 6 || state.masterDeck.length <= 28) return SoundFX.error();
    state.coins -= 6; state.masterDeck = state.masterDeck.filter((m) => m !== c); state.selectedDeckCardId = null;
    SoundFX.cardFlip(); toast(`${rankStr(c.rank)}${SUIT_SYMBOL[c.suit]} 카드를 제거했습니다`); renderDeckPreview(); syncShop(); saveRun();
  };

  // ==================== 여정 ====================
  function openRoute(nextRound) {
    state.phase = "route"; saveRun();
    const rng = makeRng(`${state.seed}:route:${nextRound}`), ev = MELIS_EVENTS[Math.floor(rng() * MELIS_EVENTS.length)];
    el.routePortrait.classList.add("hidden"); el.routeStory.classList.add("hidden");
    el.routeTitle.textContent = Scene.region(nextRound).name;
    el.routeSub.textContent = nextRound % 3 === 0 ? `${nextRound}라운드. ${josa(bossFor(nextRound).name, "이", "가")} 기다립니다.` : `${nextRound}라운드로 가는 두 갈래 길입니다.`;
    el.routeCoinText.textContent = state.coins;
    el.routeChoices.innerHTML = "";
    addRoute("넓은 길로 가기", "금화 5개를 얻고 필살기 게이지가 25% 찹니다.", true, () => { state.coins += 5; addUltCharge(25); SoundFX.coin(); leave(nextRound); });
    addRoute(ev.name, "길목의 인물을 만나 거래나 축복 가운데 하나를 고릅니다.", true, () => meet(ev, nextRound));
    openM("routeModal", true); SoundFX.door();
  }
  function addRoute(title, desc, ok, fn) {
    const b = document.createElement("button"); b.className = `route-choice-btn ${ok ? "" : "off"}`;
    b.innerHTML = `<b>${title}</b><span>${desc}</span>`; b.onclick = () => (ok ? fn() : SoundFX.error());
    el.routeChoices.appendChild(b);
  }
  function leave(nextRound, msg) {
    el.routeModal.classList.add("hidden"); state.round = nextRound; state.phase = "play"; dealRound();
    if (msg) later(() => toast(msg, 3000), state.isBoss ? 1600 : 500);
  }
  function meet(ev, nextRound) {
    SoundFX.eventChime(); fresh();
    el.routePortrait.src = `assets/portraits/${ev.portrait}`; el.routePortrait.classList.remove("hidden");
    el.routeTitle.textContent = ev.name; el.routeSub.textContent = "하나를 고르세요.";
    el.routeStory.textContent = ev.story; el.routeStory.classList.remove("hidden");
    el.routeChoices.innerHTML = "";
    ev.choices.forEach((ch, i) => { const ok = ch.canPick(state); addRoute(ch.title + (ok ? "" : " (조건이 모자람)"), ch.desc, ok, () => { const msg = ch.apply(state, makeRng(`${state.seed}:ev:${nextRound}:${i}`)); SoundFX.award(); leave(nextRound, msg); }); });
  }

  // ==================== 힌트 ====================
  function showSmartHint() {
    if (state.roundCleared || state.tutorial) return;
    document.querySelectorAll(".hint-glow").forEach((n) => n.classList.remove("hint-glow"));
    const node = (c) => el.game.querySelector(`[data-card-id="${c.id}"]`), fnd = (s) => el.foundations.querySelector(`[data-suit="${s}"]`);
    const show = (a, b, msg) => { SoundFX.hintPing(); [a, b].forEach((n) => n?.classList.add("hint-glow")); toast(msg); setTimeout(() => document.querySelectorAll(".hint-glow").forEach((n) => n.classList.remove("hint-glow")), 1900); };
    const w = state.waste[state.waste.length - 1];
    if (w && canStackFoundation(w, w.suit)) return show(node(w), fnd(w.suit), "뽑은 카드를 문양 칸에 올리세요");
    for (const pile of state.tableau) { const t = pile[pile.length - 1]; if (t?.faceUp && !t.chained && canStackFoundation(t, t.suit)) return show(node(t), fnd(t.suit), "문양 칸에 올릴 수 있습니다"); }
    for (let c = 0; c < 7; c++) {
      const pile = state.tableau[c];
      for (let i = 0; i < pile.length; i++) {
        if (!pile[i].faceUp || pile.slice(i).some((q) => q.chained)) continue;
        const under = pile[i - 1];
        if (!(i === 0 || !under.faceUp || canStackFoundation(under, under.suit) || opensParent(c, i))) continue;
        for (let k = 0; k < 7; k++) { const d = state.tableau[k]; if (k === c || (i === 0 && !d.length)) continue; if (canStackTableau(pile[i], d[d.length - 1])) return show(node(pile[i]), el.tableau.children[k], `${k + 1}번째 줄로 옮겨 보세요`); }
      }
    }
    if (w) for (let k = 0; k < 7; k++) { const d = state.tableau[k]; if (canStackTableau(w, d[d.length - 1])) return show(node(w), el.tableau.children[k], `뽑은 카드를 ${k + 1}번째 줄에 놓으세요`); }
    const ub = !getReachableWasteCards().some((c) => c && (canStackFoundation(c, c.suit) || state.tableau.some((d) => canStackTableau(c, d[d.length - 1])))) && findUnbank();
    if (ub) return show(node(ub.card), el.tableau.children[ub.col], `문양 칸의 카드를 ${ub.col + 1}번째 줄로 끌어 내려 보세요`);
    if (state.stock.length || (state.waste.length && (state.bossGimmick?.id !== "stock_limit" || state.refillsLeft > 0))) return show(el.stockSlot, null, "덱에서 카드를 뽑으세요");
    SoundFX.error(); toast("물약이나 필살기를 써 보세요");
  }

  // ==================== 저장 · 첫 화면 · 원정 ====================
  const RUN_KEY = "melis_scard_run_v2";
  const RUN_FIELDS = ["phase", "seed", "daily", "dailyRanked", "diff", "heroId", "ultCharge", "maxRelics", "blessingBonus", "vanguardPact", "omniMoveReady", "endlessMode", "round", "isBoss", "bossGimmick", "refillsLeft", "drawMode", "nextDrawMode", "seedBonus", "rerollCount", "freeRerollUsed", "shuffleCount", "score", "targetScore", "coins", "masterDeck", "stock", "waste", "foundations", "tableau", "relics", "potions", "totalScore", "shopBought", "shopHad", "lastBonus", "beacon", "duel", "openCombo", "comboHold", "log", "hit"];
  function saveRun() {
    if (state.tutorial || !["play", "shop", "route", "victory"].includes(state.phase)) return;
    if (movedAway()) return leaveMoved();
    const t = JSON.stringify(Object.fromEntries(RUN_FIELDS.map((k) => [k, state[k]])));
    try { localStorage.setItem(RUN_KEY, t); myRun = t; } catch (_) {}
  }
  // 같은 원정을 창 두 개로 열었을 때: 나중에 진행한(또는 끝낸) 창이 주인. 이 창은 첫 화면으로 물러남
  let myRun = null; // 이 창이 마지막으로 저장하거나 불러온 원정
  function movedAway() { if (myRun === null) return false; try { return localStorage.getItem(RUN_KEY) !== myRun; } catch (_) { return false; } }
  function leaveMoved() {
    if (leaveMoved.on) return; leaveMoved.on = true; myRun = null;
    setTimeout(() => { leaveMoved.on = false; showTitle(); toast("다른 창에서 진행한 원정입니다. 첫 화면에서 최신 상태로 이어 하세요", 4200); }, 0);
  }
  function cleanRun(r) {
    if (!r || typeof r !== "object" || !["play", "shop", "route", "victory"].includes(r.phase)) return null;
    let bad = false;
    const cards = (a) => { if (!Array.isArray(a) || a.length > 999) { bad = true; return []; } return a.map((c) => { if (!c || !SUITS.includes(c.suit) || !Number.isInteger(c.rank) || c.rank < 1 || c.rank > 13 || !/^[\w.:-]{1,300}$/.test(c.id)) { bad = true; return c; } return { id: c.id, suit: c.suit, rank: c.rank, faceUp: !!c.faceUp, chained: !!c.chained, ts: !!c.ts, fs: !!c.fs, enchant: ["foil", "gold", "chain"].includes(c.enchant) ? c.enchant : null }; }); };
    const from = (pool, a, max) => (Array.isArray(a) ? a : []).map((x) => pool.find((q) => q.id === x?.id)).filter(Boolean).slice(0, max).map((q) => ({ ...q }));
    const o = { phase: r.phase, seed: String(r.seed || "").slice(0, 40), heroId: HERO_IDS.includes(r.heroId) ? r.heroId : "pinkle", diff: diffOf(r.diff), drawMode: r.drawMode === 3 ? 3 : 1, nextDrawMode: r.nextDrawMode === 3 ? 3 : 1, round: Math.max(1, Math.round(num(r.round, 999, 1))), maxRelics: Math.round(num(r.maxRelics, 12, 5)), refillsLeft: Math.round(num(r.refillsLeft, 99, 99)) };
    ["daily", "dailyRanked", "beacon", "duel", "openCombo", "comboHold", "vanguardPact", "omniMoveReady", "endlessMode", "isBoss", "freeRerollUsed"].forEach((k) => { o[k] = !!r[k]; });
    ["ultCharge", "blessingBonus", "seedBonus", "rerollCount", "shuffleCount", "score", "targetScore", "coins", "totalScore", "lastBonus"].forEach((k) => { o[k] = num(r[k]); });
    o.bossGimmick = r.bossGimmick ? BOSS_GIMMICKS.find((b) => b.id === r.bossGimmick.id) || null : null;
    o.relics = from(RELIC_POOL, r.relics, 12); o.potions = from(POTION_POOL, r.potions, 60);
    const rec = cleanRecord(r); o.log = rec.log; o.hit = rec.hit;
    o.shopBought = (Array.isArray(r.shopBought) ? r.shopBought : []).filter((x) => typeof x === "string");
    o.shopHad = Array.isArray(r.shopHad) ? r.shopHad.filter((x) => typeof x === "string") : o.relics.map((x) => x.id).filter((x) => !o.shopBought.includes(x));
    o.masterDeck = cards(r.masterDeck); o.stock = cards(r.stock); o.waste = cards(r.waste);
    o.foundations = Object.fromEntries(SUITS.map((k) => [k, cards(r.foundations?.[k])]));
    o.tableau = Array.isArray(r.tableau) && r.tableau.length === 7 ? r.tableau.map(cards) : null;
    if (!bad) { // 예전 판에서 복제로 겹친 번호를 고침
      const fix = (list) => { const seen = new Set(); list.forEach((c) => { let id = c.id, n = 1; while (seen.has(id)) id = `${c.id.slice(0, 60)}-${n++}`; c.id = id; seen.add(id); }); };
      fix(o.masterDeck); fix([...o.stock, ...o.waste, ...SUITS.flatMap((k) => o.foundations[k]), ...(o.tableau || []).flat()]);
    }
    return bad || !o.tableau || !o.masterDeck.length || !o.targetScore ? null : o;
  }
  function loadRun() { try { return cleanRun(JSON.parse(localStorage.getItem(RUN_KEY))); } catch (_) { return null; } }
  const dropRun = () => { myRun = null; try { localStorage.removeItem(RUN_KEY); } catch (_) {} };

  function showTitle() {
    clearPendingTimers(); clearTimeout(state.comboTimer); state.phase = "title"; myRun = null; endTutorial(); cancelPotion(); closeInspector();
    MODALS.forEach((m) => el[m].classList.add("hidden"));
    el.ultCutin.classList.add("hidden");
    app.classList.add("on-title"); el.titleScreen.classList.remove("hidden");
    const run = loadRun();
    Scene.paint(el.scene, run ? run.round : 7); // 처음엔 등대섬
    el.continueBtn.classList.toggle("hidden", !run);
    el.newRunBtn.classList.toggle("main", !run);
    if (run) el.continueInfo.textContent = `${run.round}라운드 ${Scene.region(run.round).name}, ${run.diff === "normal" ? "" : DIFFS[run.diff].name + ", "}${run.totalScore.toLocaleString()}점`;
    const ds = saveData.dayStreak;
    el.dailyBtn.lastElementChild.textContent = saveData.dailyDate === today() ? `${ds > 1 ? `${ds}일째 이어 했습니다` : "오늘 첫 판을 했습니다"}. 다시 하면 연습` : saveData.dailyDate === dayBefore() && ds ? `${ds}일째 이어 가는 중, 오늘도 한 판` : "하루 한 판, 모두 같은 카드 배열";
    el.titleBest.textContent = saveData.bestScore ? `최고 기록 ${saveData.bestScore.toLocaleString()}점, ${saveData.bestRound}라운드` : "";
    if (!canStore()) el.titleBest.textContent = "이 브라우저가 저장을 막아, 창을 닫으면 기록이 사라집니다.";
    SoundFX.setBGMMode("title");
  }
  function leaveTitle() { app.classList.remove("on-title"); el.titleScreen.classList.add("hidden"); layout(); }
  function continueRun() {
    const run = loadRun(); if (!run) return showTitle();
    try { myRun = localStorage.getItem(RUN_KEY); } catch (_) {}
    Object.assign(state, run, { history: [], combo: run.comboHold ? 3 : 1, roundCleared: run.phase !== "play", activePotionIndex: -1 });
    leaveTitle(); render({ still: true });
    SoundFX.setBGMMode(state.isBoss ? "boss" : Scene.region(state.round).bgm);
    if (run.phase === "shop") showShop(); else if (run.phase === "route") openRoute(state.round + 1); else if (run.phase === "victory") showVictory(); else { SoundFX.shuffle(); scheduleShopIfCleared(); }
  }
  let pickDaily = false;
  function openStarter(daily) {
    pickDaily = daily;
    el.starterTitle.textContent = daily ? "오늘의 원정" : "함께 떠날 영웅";
    el.starterSub.textContent = (daily ? (saveData.dailyDate === today() ? "오늘 첫 판은 이미 했습니다. 이번 판은 오늘 순위에 오르지 않습니다. " : "모두 같은 카드 배열로 겨룹니다. 오늘 순위에는 첫 판만 오르고, 영웅을 고르면 첫 판이 시작됩니다. ") : "영웅마다 시작 물품과 필살기가 다릅니다. ") + (loadRun() ? "진행 중인 원정은 사라집니다." : "");
    el.seedRow.classList.toggle("hidden", daily); el.diffRow.classList.toggle("hidden", daily); paintDiff(); el.seedInput.value = "";
    el.starterGrid.innerHTML = "";
    STARTER_DECKS.forEach((h) => {
      const cell = document.createElement("div"), b = document.createElement("button"), g = document.createElement("button"), wins = saveData.heroWins[h.id];
      cell.className = "starter-cell"; b.className = "starter-item"; g.className = "gear";
      const draw = () => {
        const k = daily ? 0 : gearOf(h.id), kit = k ? GEARS[h.id][k - 1] : null, open = [0, 1, 2].filter((x) => gearOpen(h.id, x));
        b.innerHTML = `<img src="assets/portraits/${h.portrait}" alt=""><div><b>${h.name}${wins ? ` 👑${wins}` : ""}</b><p>${kit ? kit.desc + "로 시작" : h.desc}</p><p><em>${h.ultName}</em> ${h.ultDesc}</p></div>`;
        g.disabled = open.length < 2;
        g.innerHTML = open.length < 2 ? "6라운드를 통과하면 새 시작 짐이 열립니다" : `시작 짐 <b>${kit ? kit.name : "기본"}</b>, 눌러서 바꾸기${open.length < 3 ? "<small>세 번 승리하면 하나 더</small>" : ""}`;
        g.onclick = () => { saveData.gear[h.id] = open[(open.indexOf(k) + 1) % open.length]; persistSave(); SoundFX.uiTap(); draw(); };
      };
      draw(); b.onclick = () => startRun(h);
      cell.append(b); if (!daily) cell.append(g);
      el.starterGrid.appendChild(cell);
    });
    openM("starterModal");
  }
  const gearOf = (h) => (gearOpen(h, saveData.gear[h]) ? saveData.gear[h] : 0);
  const paintDiff = () => [...el.diffSeg.children].forEach((b) => b.classList.toggle("on", b.dataset.v === saveData.diff));
  el.diffSeg.onclick = (e) => { const v = e.target.dataset?.v; if (!v) return; saveData.diff = diffOf(v); persistSave(); SoundFX.uiTap(); paintDiff(); };
  function startRun(h) {
    clearPendingTimers(); endTutorial(); myRun = null;
    const first = pickDaily && saveData.dailyDate !== today();
    if (first) { saveData.dayStreak = saveData.dailyDate === dayBefore() ? saveData.dayStreak + 1 : 1; saveData.dayBest = Math.max(saveData.dayBest, saveData.dayStreak); saveData.dailyDate = today(); persistSave(); }
    const k = pickDaily ? 0 : gearOf(h.id), kit = k ? GEARS[h.id][k - 1] : h;
    Object.assign(state, {
      seed: pickDaily ? `DAILY-${today()}` : el.seedInput.value.trim().replace(/^DAILY-/i, "D-") || randomSeedCode(), daily: pickDaily, dailyRanked: first, diff: pickDaily ? "normal" : saveData.diff, heroId: h.id, ultCharge: 35, maxRelics: 5, blessingBonus: 0,
      vanguardPact: false, omniMoveReady: false, endlessMode: false, round: 1, coins: kit.coins, drawMode: kit.drawMode, nextDrawMode: kit.drawMode, totalScore: 0, seedBonus: 0, shopBought: [], dayPosted: false, beacon: false, duel: false, openCombo: false, log: [], hit: { p: 0, r: 0, t: "" }, phase: "play",
      relics: kit.relicIds.map((id) => ({ ...RELIC_POOL.find((r) => r.id === id) })), potions: kit.potionIds.map((id) => ({ ...POTION_POOL.find((p) => p.id === id) })), masterDeck: createMasterDeck()
    });
    [...kit.relicIds, ...kit.potionIds].forEach(discover);
    MODALS.forEach((m) => el[m].classList.add("hidden"));
    leaveTitle(); dealRound();
  }

  const statHtml = (a) => a.map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join("");
  function endGame(reason, won) {
    if (state.phase === "end") return;
    if (state.tutorial) return showTitle();
    if (movedAway()) return leaveMoved(); // 다른 창에서 이미 끝냈거나 더 나아간 원정
    clearPendingTimers(); clearTimeout(state.comboTimer); cancelPotion(); closeInspector(); dropRun();
    if (state.phase === "play") logRound(); else keepBest();
    state.phase = "end"; saveData.streak = 0;
    const record = state.totalScore > 0 && !(saveData.topRuns || []).some((r) => r.score >= state.totalScore);
    saveData.topRuns = [...(saveData.topRuns || []), { date: today(), round: state.round, score: state.totalScore, hero: state.heroId, diff: state.diff, ...cleanRecord(state) }].sort((a, b) => b.score - a.score).slice(0, 10);
    persistSave();
    if (!won) SoundFX.lose();
    SoundFX.setBGMMode("title");
    MODALS.forEach((m) => el[m].classList.add("hidden"));
    el.endTitle.textContent = won ? "멜리스의 구원자" : record ? "새 최고 기록" : "원정을 마쳤습니다";
    el.endDesc.textContent = reason;
    el.endStats.innerHTML = statHtml([["총점", state.totalScore.toLocaleString()], ["도달", `${state.round}라운드`], ["내 최고", saveData.bestScore.toLocaleString()]]);
    state.log = [...state.log]; // 이 원정의 표시
    el.endRecord.innerHTML = recordHtml(state);
    el.nickInput.value = saveData.nick || "";
    const can = state.totalScore > 0; el.postRow.classList.toggle("hidden", !can);
    el.postBtn.disabled = false; el.postNote.textContent = !can ? "" : state.dailyRanked ? "오늘의 원정 순위와 보통 순위에 함께 올라갑니다." : `${DIFFS[state.diff].name} 순위에 올라갑니다.`;
    openM("endModal", true);
  }
  function recordHtml(r) {
    const rec = cleanRecord(r), top = Math.max(1, ...rec.log.map((x) => x[1]));
    if (!rec.log.length) return `<p class="note">라운드별 기록이 없는 옛 원정입니다.</p>`;
    return `<h3>라운드별 점수</h3><ol class="rec">${rec.log.map(([n, sc, goal]) => `<li class="${sc < goal ? "fail" : n % 3 ? "" : "boss-row"}"><span>${n}</span><i><u style="width:${Math.max(2, Math.round((sc / top) * 100))}%"></u></i><b>${sc.toLocaleString()}</b><em>/ ${goal.toLocaleString()}</em></li>`).join("")}</ol>` +
      (rec.hit.p ? `<p class="rec-line"><span>가장 큰 한 수</span><b>${rec.hit.t} ${rec.hit.p.toLocaleString()}점</b> <small>${rec.hit.r}라운드</small></p>` : "") +
      (rec.relics.length ? `<p class="rec-line"><span>마지막 유물</span>${rec.relics.map((id) => { const q = RELIC_POOL.find((x) => x.id === id); return `<b>${q.icon} ${q.name}</b>`; }).join(" ")}</p>` : "");
  }
  // 결과 공유: 폰은 공유 창, PC 는 글 복사
  el.shareBtn.onclick = async () => {
    const marks = state.log.slice(-15).map(([n, sc, goal]) => (sc < goal ? "🟥" : n % 3 ? "🟩" : "👑")).join("");
    const text = `S카드 ${state.daily ? `오늘의 원정 ${state.seed.slice(6)}${state.dailyRanked ? "" : " (연습)"}` : `원정 (${DIFFS[state.diff].name})`}\n${getCurrentHero().name}, ${state.round}라운드, ${state.totalScore.toLocaleString()}점\n${marks}${state.dailyRanked && saveData.dayStreak > 1 ? `\n${saveData.dayStreak}일째 이어 하는 중` : ""}\nhttps://hunterkmyp.github.io/scard/`;
    if (isTouch && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === "AbortError") return; } }
    let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {}
    if (!ok) { const t = document.createElement("textarea"); t.value = text; el.endModal.append(t); t.select(); try { ok = document.execCommand("copy"); } catch (_) {} t.remove(); }
    SoundFX.uiTap(); toast(ok ? "결과를 복사했습니다" : "복사하지 못했습니다");
  };
  el.postBtn.onclick = async () => {
    const n = SCARD_RANK.cleanName(el.nickInput.value);
    if (n && SCARD_RANK.badName(n)) { el.postNote.textContent = "순위에 쓸 수 없는 닉네임입니다. 다른 이름을 적어 주세요."; el.nickInput.focus(); return SoundFX.error(); }
    if (!n) { el.nickInput.focus(); return SoundFX.error(); }
    saveData.nick = n; persistSave();
    const rec = { n, s: Math.min(99999999, state.totalScore), r: Math.min(99, state.round), h: state.heroId, board: DIFFS[state.diff].board };
    el.postBtn.disabled = true; el.postNote.textContent = "올리는 중입니다.";
    const run = state.log, here = () => state.log === run; // 올리는 사이 새 원정을 시작했는지
    try {
      let late = false;
      if (state.dailyRanked && !state.dayPosted) {
        try { await SCARD_RANK.post(SCARD_RANK.dayBoard(state.seed.slice(6)), rec); }
        catch (e) { if (e.status !== 403 || state.seed.slice(6) === today()) throw e; late = true; } // 지난 날짜의 순위는 닫혀 있음
        if (here()) state.dayPosted = true;
      }
      if (!here()) { await SCARD_RANK.post(rec.board, rec); return; }
      const done = await SCARD_RANK.post(DIFFS[state.diff].board, rec);
      if (!here()) return;
      el.postNote.textContent = late ? "날짜가 지나 오늘의 원정 순위에는 못 올리고, 보통 순위에만 올렸습니다." : done === "kept" ? "순위에 더 높은 내 기록이 있어 그대로 두었습니다." : "순위에 올렸습니다."; el.postRow.classList.add("hidden"); SoundFX.award();
    } catch (e) { if (!here()) return; el.postBtn.disabled = false; el.postNote.textContent = `${e.status === 403 ? "순위 서버가 기록을 받지 않았습니다. 30초 뒤에 다시 눌러 보세요." : "순위 서버에 연결하지 못했습니다."} 기록은 이 기기에 남아 있습니다.`; SoundFX.error(); }
  };
  el.nickInput.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing && !el.postBtn.disabled) { e.preventDefault(); el.nickInput.blur(); el.postBtn.click(); } });
  async function showRank(tab) {
    [...el.rankSeg.children].forEach((b) => b.classList.toggle("on", b.dataset.v === tab));
    const list = el.rankList, msg = (t) => { list.innerHTML = `<li class="msg">${t}</li>`; };
    const put = (rows) => { if (!rows.length) return msg("아직 기록이 없습니다."); list.innerHTML = ""; rows.forEach((r, i) => { const li = document.createElement("li"); li.innerHTML = `<span>${i + 1}</span><b></b><span>${r.r}라운드</span><strong>${r.s.toLocaleString()}</strong>`; li.querySelector("b").textContent = r.n; list.appendChild(li); }); };
    showRank.tab = tab;
    if (tab === "me") {
      put(saveData.topRuns.map((r) => ({ n: r.diff === "normal" ? r.date.slice(2) : `${r.date.slice(2)} ${DIFFS[r.diff].name}`, r: r.round, s: r.score })));
      if (saveData.topRuns.length) [...list.children].forEach((li, i) => {
        const r = saveData.topRuns[i], b = document.createElement("button"); b.className = "btn"; b.textContent = "보기"; li.classList.add("mine");
        b.onclick = () => { el.recordTitle.textContent = `${r.date} 원정`; el.recordSub.textContent = `${STARTER_DECKS.find((h) => h.id === r.hero).name}, ${DIFFS[r.diff].name}, ${r.round}라운드, ${r.score.toLocaleString()}점`; el.recordBody.innerHTML = recordHtml(r); openM("recordModal"); };
        li.appendChild(b);
      });
      return;
    }
    msg("불러오는 중입니다.");
    try { const rows = await SCARD_RANK.top(tab === "day" ? SCARD_RANK.dayBoard(today()) : tab); if (showRank.tab === tab) put(rows); } catch (_) { if (showRank.tab === tab) msg("순위 서버에 연결하지 못했습니다."); }
  }

  // ==================== 연습 판 (정해진 카드로 여섯 단계) ====================
  const byId = (id) => el.game.querySelector(`[data-card-id="${id}"]`);
  const TUT = [
    { kind: "card", id: "t_H9", on: () => byId("t_H9"), text: "빛나는 9를 눌러 보세요. 검은 10 밑으로 저절로 갑니다. 줄에는 빨강과 검정을 번갈아, 하나씩 작은 수로 놓습니다.", ok: () => state.tableau[2].length > 1 },
    { kind: "card", id: "t_C8", on: () => byId("t_C8"), text: "이번에는 검은 8을 끌어서 빨간 9 위에 놓아 보세요. 눌러도 됩니다.", ok: () => state.tableau[2].length > 2 },
    { kind: "card", id: "t_D1", on: () => byId("t_D1"), text: "뒤집혀 나온 A를 누르세요. A부터 K까지 같은 문양을 문양 칸에 모으면 점수가 큽니다.", ok: () => state.foundations.D.length > 0 },
    { kind: "draw", on: () => el.stockSlot, text: "줄에서 더 옮길 카드가 없으면 덱을 눌러 새 카드를 뽑습니다.", ok: () => state.waste.length > 0 },
    { kind: "card", id: "t_D2", on: () => byId("t_D2"), text: "뽑은 2도 문양 칸에 올리세요. 점수를 잇달아 내면 콤보가 올라 점수가 불어납니다.", ok: () => state.foundations.D.length > 1 },
    { kind: "ult", on: () => el.ultBtn, enter: () => { state.ultCharge = 100; }, text: "점수를 내면 영웅의 게이지가 찹니다. 가득 찬 필살기를 눌러 보세요.", ok: () => state.ultCharge < 100 }
  ];
  function tutAllows(kind, id) {
    if (!state.tutorial) return true;
    const t = TUT[state.tutorial - 1]; return !!t && t.kind === kind && (kind !== "card" || t.id === id);
  }
  function tutStep() {
    if (!state.tutorial) return;
    let t = TUT[state.tutorial - 1];
    while (t && t.ok()) { state.tutorial++; t = TUT[state.tutorial - 1]; if (t?.enter) { t.enter(); return render({ still: true }); } }
    document.querySelectorAll(".tut-glow").forEach((n) => n.classList.remove("tut-glow"));
    t?.on()?.classList.add("tut-glow");
    el.tutCount.textContent = t ? `${state.tutorial} / ${TUT.length}` : "연습 끝";
    el.tutText.textContent = t ? t.text : "위쪽의 목표 점수를 넘기면 상점을 거쳐 다음 지역으로 갑니다. 유물과 물약을 모아 9라운드의 말라카르를 막아 주세요.";
    el.tutBtn.textContent = t ? "건너뛰기" : "원정 떠나기"; el.tutBtn.classList.toggle("main", !t);
    el.tutBar.classList.remove("hidden");
  }
  function endTutorial() { state.tutorial = null; el.tutBar.classList.add("hidden"); document.querySelectorAll(".tut-glow").forEach((n) => n.classList.remove("tut-glow")); }
  function startTutorial(daily = false) {
    saveRun(); myRun = null; clearPendingTimers(); pickDaily = daily;
    saveData.seenHelp = true; persistSave();
    const c = (t, up = true) => ({ id: `t_${t}`, suit: t[0], rank: +t.slice(1), faceUp: up, enchant: null });
    const tableau = [[c("D1", false), c("H9")], [c("C8")], [c("S10")], [c("C3", false), c("H13")], [c("H4", false), c("S6")], [c("S2", false), c("C11")], [c("D7", false), c("S12")]];
    const stock = [c("H5", false), c("C9", false), c("D2", false)];
    Object.assign(state, {
      tutorial: 1, phase: "play", seed: "TUTORIAL", daily: false, dailyRanked: false, diff: "normal", heroId: "pinkle", ultCharge: 35, maxRelics: 5, blessingBonus: 0, vanguardPact: false, omniMoveReady: false, endlessMode: false,
      round: 1, isBoss: false, bossGimmick: null, refillsLeft: 99, coins: 0, drawMode: 1, nextDrawMode: 1, score: 0, totalScore: 0, targetScore: 500, seedBonus: 0, combo: 1, roundCleared: false, activePotionIndex: -1, history: [],
      beacon: false, duel: false, openCombo: false, log: [], hit: { p: 0, r: 0, t: "" },
      relics: [], potions: [], tableau, stock, waste: [], foundations: { H: [], D: [], S: [], C: [] }, masterDeck: [...tableau.flat(), ...stock].map((x) => ({ ...x }))
    });
    MODALS.forEach((m) => el[m].classList.add("hidden"));
    leaveTitle(); SoundFX.setBGMMode(Scene.region(1).bgm); SoundFX.shuffle(); render({ still: true });
  }
  // 처음 켠 사람은 연습 판부터
  const begin = (daily) => (saveData.seenHelp ? openStarter(daily) : startTutorial(daily));
  el.tutBtn.onclick = () => { const d = pickDaily; showTitle(); openStarter(d); };
  el.tutOpenBtn.onclick = () => startTutorial(false);

  // ==================== 설정 ====================
  const isTouch = matchMedia("(pointer: coarse)").matches, root = document.documentElement;
  const canFull = !!root.requestFullscreen, isFull = () => !!document.fullscreenElement;
  function renderSettings() {
    const a = SoundFX.getConfig(); el.volMusic.value = a.muted ? 0 : a.music * 100; el.volSfx.value = a.muted ? 0 : a.sfx * 100;
    el.drawSeg.parentElement.classList.toggle("hidden", state.phase !== "play" || !!state.tutorial);
    [...el.suitSeg.children].forEach((b) => b.classList.toggle("on", (b.dataset.v === "4") === saveData.suit4));
    el.backRow.innerHTML = "";
    ["", ...HERO_IDS].forEach((h) => {
      const b = document.createElement("button"), name = h ? STARTER_DECKS.find((x) => x.id === h).name.split(" ").pop() : "기본", open = backOpen(h);
      b.className = `back-pick back-${h || "base"} ${saveData.back === h ? "on" : ""} ${open ? "" : "locked"}`; b.setAttribute("aria-label", `카드 뒷면 ${name}`); b.innerHTML = `<i class="card face-down"></i><span>${name}</span>`;
      b.onclick = () => { if (!open) { SoundFX.error(); return toast(`${name} 영웅으로 승리하면 열립니다`); } saveData.back = h; persistSave(); paintBack(); SoundFX.cardFlip(); renderSettings(); };
      el.backRow.appendChild(b);
    });
    [...el.vibSeg.children].forEach((b) => b.classList.toggle("on", (b.dataset.v === "1") === saveData.vib));
    el.vibRow.classList.toggle("hidden", !(isTouch && navigator.vibrate));
    [...el.drawSeg.children].forEach((b) => b.classList.toggle("on", +b.dataset.v === state.nextDrawMode));
    [...el.speedSeg.children].forEach((b) => b.classList.toggle("on", +b.dataset.v === state.speed));
    el.fullRow.classList.toggle("hidden", !canFull); el.fullBtn.textContent = isFull() ? "전체화면 끄기" : "전체화면";
    el.setNote.textContent = !canFull && isTouch && !navigator.standalone ? "아이폰은 공유 단추에서 ‘홈 화면에 추가’를 하면 전체화면으로 열립니다." : "";
  }
  const vol = (fn) => (e) => {
    const v = e.target.value / 100;
    if (SoundFX.isMuted()) { SoundFX.toggleMute(); fn(v); renderSettings(); } else fn(v); // 소리를 다시 켜면 다른 막대도 제자리로
  };
  el.volMusic.oninput = vol(SoundFX.setMusic); el.volSfx.oninput = vol(SoundFX.setSfx); el.volSfx.onchange = () => SoundFX.foundation();
  el.drawSeg.onclick = (e) => {
    const v = +e.target.dataset?.v; if (!v) return;
    state.nextDrawMode = v; SoundFX.uiTap();
    if (!state.history.length && state.score === 0 && !state.waste.length) state.drawMode = v; else if (v !== state.drawMode) toast(`다음 라운드부터 ${v}장씩 뽑습니다`);
    renderSettings(); render({ still: true });
  };
  el.speedSeg.onclick = (e) => { const v = +e.target.dataset?.v; if (!v) return; state.speed = v; saveData.speed = v; persistSave(); SoundFX.uiTap(); renderSettings(); };
  const paintBack = () => HERO_IDS.forEach((h) => el.game.classList.toggle(`back-${h}`, saveData.back === h && backOpen(h)));
  paintBack();
  el.suitSeg.onclick = (e) => { const v = e.target.dataset?.v; if (!v) return; saveData.suit4 = v === "4"; persistSave(); app.classList.toggle("suit4", saveData.suit4); SoundFX.uiTap(); renderSettings(); };
  el.vibSeg.onclick = (e) => { const v = e.target.dataset?.v; if (!v) return; saveData.vib = v === "1"; persistSave(); SoundFX.foundation(); renderSettings(); };
  app.classList.toggle("suit4", saveData.suit4);
  // 진동: 소리를 내는 순간에 함께(안드로이드만 됨)
  Object.entries({ cardPick: 8, foundation: 14, chainBreak: 40, error: [18, 40, 18], roundClear: [30, 50, 60], ultimateCast: [40, 40, 90] }).forEach(([k, p]) => {
    const play = SoundFX[k]; SoundFX[k] = (...a) => { play(...a); if (isTouch && saveData.vib) navigator.vibrate?.(p); };
  });

  // ==================== 기록 내보내기 · 가져오기 ====================
  el.exportBtn.onclick = () => {
    saveRun(); let run = null; try { run = JSON.parse(localStorage.getItem(RUN_KEY)); } catch (_) {}
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "scard", v: 1, date: today(), save: saveData, run })], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `scard-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000); toast("기록 파일을 저장했습니다");
  };
  el.importBtn.onclick = () => el.importFile.click();
  el.importFile.onchange = async () => {
    const f = el.importFile.files[0]; el.importFile.value = ""; if (!f) return;
    let j = null; try { if (f.size < 2e6) j = JSON.parse(await f.text()); } catch (_) {}
    if (j?.app !== "scard" || !j.save || typeof j.save !== "object") { SoundFX.error(); return toast("S카드 기록 파일이 아닙니다"); }
    const save = cleanSave(j.save), run = cleanRun(j.run);
    openInspector("이 기록으로 바꿀까요?", `${dateStr(j.date) || "날짜 모름"}, 최고 ${save.bestScore.toLocaleString()}점. 이 기기의 기록과 진행 중인 원정은 사라집니다.`, "바꾸기", "danger", () => {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(RUN_KEY); } catch (_) { return toast("이 브라우저에는 저장할 수 없습니다"); }
      location.reload();
    });
  };

  let fullFail = 0; // 전체화면이 안 되는 기기에서 누를 때마다 다시 청하지 않게
  const goFull = () => Promise.resolve(root.requestFullscreen({ navigationUI: "hide" })).then(() => { fullFail = 0; }, () => { fullFail++; });
  el.fullBtn.onclick = () => (isFull() ? (offFull = true, document.exitFullscreen()) : (offFull = false, goFull()));
  let offFull = false; // 폰은 손을 대면 전체화면, 설정에서 끈 경우만 예외
  if (isTouch && canFull) window.addEventListener("click", (e) => { if (!isFull() && !offFull && fullFail < 2 && !e.target.closest?.("#fullBtn, #shareBtn, #importBtn, #exportBtn")) goFull(); }, true);
  document.addEventListener("fullscreenchange", () => { if (isOpen("setModal")) renderSettings(); });

  // ==================== 단추 · 단축키 ====================
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeM(b.closest(".modal").id)));
  document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openers[b.dataset.open]()));
  ["menuModal", "setModal", "helpModal", "deckModal", "codexModal", "rankModal", "starterModal", "recordModal"].forEach((id) => el[id].addEventListener("click", (e) => { if (e.target === el[id]) closeM(id); }));
  el.rankSeg.onclick = (e) => { if (e.target.dataset?.v) { SoundFX.uiTap(); showRank(e.target.dataset.v); } };
  el.continueBtn.onclick = continueRun;
  el.newRunBtn.onclick = () => begin(false);
  el.dailyBtn.onclick = () => begin(true);
  el.menuBtn.onclick = () => openM("menuModal");
  el.deckBtn.onclick = openDeck; el.shopDeckBtn.onclick = openDeck;
  el.toTitleBtn.onclick = () => { saveRun(); showTitle(); };
  el.giveUpBtn.onclick = () => { closeM("menuModal"); openInspector("원정을 마칠까요?", "지금 점수로 기록을 남기고 끝냅니다. 되돌릴 수 없습니다.", "마치기", "danger", () => endGame("스스로 원정을 마쳤습니다.")); };
  el.settleRunBtn.onclick = () => endGame("더 움직일 카드가 없었습니다.");
  el.inspectorCloseBtn.onclick = closeInspector;
  el.cancelPotionBtn.onclick = () => { cancelPotion(); render(); };
  el.bossBanner.onclick = () => state.bossGimmick && openInspector(state.bossGimmick.name, `${state.bossGimmick.desc}. “${state.bossGimmick.quote}”`);
  el.stockSlot.onclick = drawFromStock; el.drawBtn.onclick = drawFromStock;
  el.undoBtn.onclick = undo; el.hintBtn.onclick = showSmartHint; el.autoFinishBtn.onclick = runAutoFinish; el.ultBtn.onclick = triggerUltimate;
  el.shopRerollBtn.onclick = () => {
    const cost = getRerollCost(); if (state.coins < cost) { SoundFX.error(); return toast("금화가 부족합니다"); }
    state.coins -= cost; if (!cost) state.freeRerollUsed = true;
    state.rerollCount += 1; state.shopBought = []; state.shopHad = state.relics.map((r) => r.id); SoundFX.refill(); populateShopItems(); syncShop(); saveRun();
  };
  el.nextRoundBtn.onclick = () => { closeInspector(); el.shopModal.classList.add("hidden"); openRoute(state.round + 1); };
  el.victoryEndlessBtn.onclick = () => { state.endlessMode = true; el.victoryModal.classList.add("hidden"); enterShop(); };
  el.victorySettleBtn.onclick = () => endGame("아홉 지역을 지나 대륙을 지켜 냈습니다.", true);
  el.endRestartBtn.onclick = () => { showTitle(); openStarter(false); };
  el.endTitleBtn.onclick = showTitle;

  window.addEventListener("keydown", (e) => {
    if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== "range") return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === "Escape") {
      if (state.activePotionIndex >= 0) return el.cancelPotionBtn.click();
      if (!el.itemInspector.classList.contains("hidden")) return closeInspector();
      const top = ["recordModal", "setModal", "helpModal", "codexModal", "rankModal", "deckModal", "starterModal", "menuModal"].find(isOpen);
      if (top) return closeM(top);
      if (state.phase === "play") openM("menuModal");
      return;
    }
    if (e.code === "KeyM") { toast(SoundFX.toggleMute() ? "소리를 껐습니다" : "소리를 켰습니다"); if (isOpen("setModal")) renderSettings(); return; }
    if (state.phase !== "play" || anyOpen()) return;
    const act = { Space: drawFromStock, KeyD: drawFromStock, KeyZ: undo, KeyQ: triggerUltimate, KeyF: showSmartHint, KeyA: runAutoFinish }[e.code];
    if (act) { e.preventDefault(); act(); }
  });
  let rz = 0;
  const relayout = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); if (["play", "shop", "route", "victory"].includes(state.phase)) render({ still: true }); }); };
  window.addEventListener("resize", relayout);
  document.addEventListener("contextmenu", (e) => { if (e.target.closest?.(".game")) e.preventDefault(); });
  document.addEventListener("gesturestart", (e) => e.preventDefault());

  // 다른 탭의 기록 · 자정이 지난 날짜를 첫 화면에 반영
  const freshen = () => { if (document.hidden) return; pullSave(); if (["play", "shop", "route", "victory"].includes(state.phase) && !state.tutorial && movedAway()) return leaveMoved(); if (state.phase === "title" && !anyOpen() && el.itemInspector.classList.contains("hidden")) showTitle(); };
  window.addEventListener("storage", (e) => { if (e.key !== SAVE_KEY && e.key !== RUN_KEY && e.key !== null) return; pullSave(); freshen(); });
  document.addEventListener("visibilitychange", freshen); window.addEventListener("pageshow", (e) => { if (e.persisted) freshen(); });

  state.speed = saveData.speed || 1;
  layout(); showTitle();
  document.fonts?.ready.then(relayout);
  if (location.hash === "#dev" && location.protocol !== "https:") window.DEV = { saveData, persistSave, MELIS_EVENTS, meet, GEARS, state, cleanSave, cleanRun, DIFFS, render, startRun, STARTER_DECKS, moveCardsTo, drawFromStock, canStackFoundation, canStackTableau, getLayout: () => ({ ...L }), endGame, openShop, dealRound, triggerUltimate, hasProductiveMove, stepOneFoundationMove, RELIC_POOL, POTION_POOL, BOSS_GIMMICKS, bossFor };
})();
