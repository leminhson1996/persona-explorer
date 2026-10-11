// One new thing a day, from every field there is.
//
// Every discovery starts from a seed in this catalog: a question you guess at first, then the real
// answer with a source. Nothing here is invented at run time — Claude only helps you think about a
// fact that is already written down, so a number on the screen is a number someone measured.
//
// A seed you have met becomes a star in your sky, grouped by field into constellations. Stars dim
// unless you come back to them: a short review relights one and pushes it further up the ladder.
import type { Bi, Lang } from "./i18n";

export type DomainId =
  | "quantum" | "matter" | "cell" | "body" | "brain"
  | "evolution" | "plants" | "animals" | "ocean" | "earth"
  | "climate" | "astronomy" | "cosmos" | "math" | "tech"
  | "history" | "language" | "art" | "economy" | "mind";

export interface Domain {
  id: DomainId;
  name: Bi;
  icon: string;
  /** Where its constellation sits in the sky, 0–1 of the width and height. */
  x: number;
  y: number;
}

export const DOMAINS: Domain[] = [
  { id: "quantum", name: { en: "The very small", vi: "Thế giới lượng tử" }, icon: "⚛️", x: 0.09, y: 0.17 },
  { id: "matter", name: { en: "Matter", vi: "Vật chất" }, icon: "🧊", x: 0.27, y: 0.12 },
  { id: "cell", name: { en: "The cell", vi: "Tế bào" }, icon: "🧫", x: 0.45, y: 0.19 },
  { id: "body", name: { en: "Your body", vi: "Cơ thể" }, icon: "🫀", x: 0.63, y: 0.13 },
  { id: "brain", name: { en: "The brain", vi: "Não bộ" }, icon: "🧠", x: 0.82, y: 0.18 },
  { id: "evolution", name: { en: "Evolution", vi: "Tiến hoá" }, icon: "🧬", x: 0.1, y: 0.39 },
  { id: "plants", name: { en: "Plants", vi: "Thực vật" }, icon: "🌳", x: 0.29, y: 0.35 },
  { id: "animals", name: { en: "Animals", vi: "Động vật" }, icon: "🐙", x: 0.47, y: 0.42 },
  { id: "ocean", name: { en: "The ocean", vi: "Đại dương" }, icon: "🌊", x: 0.66, y: 0.37 },
  { id: "earth", name: { en: "The Earth", vi: "Trái Đất" }, icon: "🪨", x: 0.85, y: 0.41 },
  { id: "climate", name: { en: "Climate", vi: "Khí hậu" }, icon: "🌡️", x: 0.11, y: 0.62 },
  { id: "astronomy", name: { en: "The sky", vi: "Bầu trời" }, icon: "🔭", x: 0.31, y: 0.59 },
  { id: "cosmos", name: { en: "The universe", vi: "Vũ trụ" }, icon: "🌌", x: 0.49, y: 0.65 },
  { id: "math", name: { en: "Numbers", vi: "Toán học" }, icon: "🔢", x: 0.69, y: 0.6 },
  { id: "tech", name: { en: "Machines", vi: "Công nghệ" }, icon: "🛠️", x: 0.87, y: 0.64 },
  { id: "history", name: { en: "History", vi: "Lịch sử" }, icon: "🏺", x: 0.1, y: 0.85 },
  { id: "language", name: { en: "Language", vi: "Ngôn ngữ" }, icon: "🗣️", x: 0.3, y: 0.82 },
  { id: "art", name: { en: "Art", vi: "Nghệ thuật" }, icon: "🎨", x: 0.48, y: 0.87 },
  { id: "economy", name: { en: "How we trade", vi: "Kinh tế" }, icon: "⚖️", x: 0.68, y: 0.83 },
  { id: "mind", name: { en: "The mind", vi: "Tâm lý" }, icon: "🪞", x: 0.86, y: 0.86 },
];

export const domainById = (id: DomainId): Domain => DOMAINS.find((d) => d.id === id)!;

/** How you are asked: a number to place on a log scale, or one answer out of three. */
export type Question =
  | { kind: "number"; answer: number; unit: Bi; min: number; max: number }
  | { kind: "choice"; options: Bi[]; answer: number };

export interface Seed {
  id: string;
  domain: DomainId;
  /** 1 is the doorway of a field, 3 is the back room. You meet them in that order. */
  level: 1 | 2 | 3;
  ask: Bi;
  guess: Question;
  reveal: Bi; // the answer in one line
  fact: Bi; // why it matters
  source: string;
  carry: Bi; // something to do or notice away from the screen
}

export const SEEDS: Seed[] = [
  // ---------- The very small ----------
  {
    id: "q-paper", domain: "quantum", level: 1,
    ask: { en: "A sheet of paper is how many atoms thick?", vi: "Một tờ giấy dày bằng bao nhiêu nguyên tử?" },
    guess: { kind: "number", answer: 1e6, unit: { en: "atoms", vi: "nguyên tử" }, min: 10, max: 1e10 },
    reveal: { en: "About a million.", vi: "Khoảng một triệu." },
    fact: {
      en: "Paper is about 0.1 mm thick; an atom is about 0.1 nanometres across — a million times smaller. Everything you call thin is still a crowd. This is also why nothing you see with your eyes can ever show you an atom: visible light's own waves are thousands of atoms long, so an atom is smaller than the ruler light itself provides.",
      vi: "Tờ giấy dày khoảng 0,1 mm; một nguyên tử rộng khoảng 0,1 nanomet — nhỏ hơn một triệu lần. Thứ bạn gọi là mỏng vẫn là cả một đám đông. Cũng vì vậy mà mắt thường không bao giờ thấy được nguyên tử: bước sóng ánh sáng nhìn thấy đã dài bằng hàng nghìn nguyên tử, nên nguyên tử nhỏ hơn cả cây thước mà ánh sáng có thể cho mượn.",
    },
    source: "0.1 mm paper ÷ 0.1 nm atomic diameter",
    carry: { en: "Pinch a sheet of paper between your fingers and hold the number for a second.", vi: "Kẹp một tờ giấy giữa hai ngón tay và giữ con số đó trong đầu một giây." },
  },
  {
    id: "q-empty", domain: "quantum", level: 2,
    ask: { en: "An atom is how many times wider than its own nucleus?", vi: "Nguyên tử rộng gấp bao nhiêu lần hạt nhân của chính nó?" },
    guess: { kind: "number", answer: 1e5, unit: { en: "times", vi: "lần" }, min: 10, max: 1e9 },
    reveal: { en: "About 100,000 times.", vi: "Khoảng 100.000 lần." },
    fact: {
      en: "If an atom were a football stadium, the nucleus would be a grain of rice on the centre spot, and almost everything in between would be empty. You are mostly that emptiness. The reason you don't fall through your chair isn't solidity — it is electrons refusing to share the same state, pushing back.",
      vi: "Nếu nguyên tử là một sân vận động, hạt nhân chỉ là hạt gạo đặt giữa sân, còn gần như toàn bộ khoảng giữa là trống rỗng. Bạn phần lớn là khoảng trống ấy. Việc bạn không lọt qua chiếc ghế đang ngồi không phải vì vật chất đặc, mà vì các electron từ chối ở chung một trạng thái và đẩy nhau ra.",
    },
    source: "Rutherford's gold-foil experiment, 1911",
    carry: { en: "Press your palm on the table: that firmness is electrons, not stuff.", vi: "Áp lòng bàn tay xuống mặt bàn: cái cứng ấy là electron, không phải vật chất đặc." },
  },
  {
    id: "q-twoslit", domain: "quantum", level: 3,
    ask: { en: "Electrons are fired at two slits one at a time, hours apart. What builds up on the screen?", vi: "Bắn từng electron một qua hai khe, cách nhau hàng giờ. Trên màn hình dần hiện ra cái gì?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Two bands, one behind each slit", vi: "Hai vệt, mỗi vệt sau một khe" },
      { en: "Many stripes — an interference pattern", vi: "Nhiều vân sáng tối xen kẽ — vân giao thoa" },
      { en: "One blur in the middle", vi: "Một vệt mờ ở giữa" },
    ] },
    reveal: { en: "Stripes. Each electron interferes with itself.", vi: "Các vân giao thoa. Mỗi electron giao thoa với chính nó." },
    fact: {
      en: "Sent one at a time, each electron lands as a single dot — but after enough of them the dots pile into interference stripes. Alone, each one went through both slits as a wave of possibility. Watch which slit it takes, and the stripes vanish. This was filmed electron by electron in 1989; it is not a thought experiment.",
      vi: "Bắn từng hạt một, mỗi electron đáp xuống thành một chấm — nhưng đủ nhiều chấm thì chúng xếp thành các vân giao thoa. Khi đi một mình, mỗi electron đã qua cả hai khe như một làn sóng khả năng. Nếu bạn rình xem nó qua khe nào, các vân biến mất. Năm 1989 người ta đã quay lại được từng electron một; đây không phải thí nghiệm tưởng tượng.",
    },
    source: "Tonomura et al., American Journal of Physics 57 (1989)",
    carry: { en: "Notice once today where watching something changed it.", vi: "Hôm nay thử để ý một lần: việc bạn nhìn vào đã làm điều đó khác đi." },
  },

  // ---------- Matter ----------
  {
    id: "m-ice", domain: "matter", level: 1,
    ask: { en: "By how much does water expand when it freezes?", vi: "Nước nở ra bao nhiêu phần trăm khi đóng băng?" },
    guess: { kind: "number", answer: 9, unit: { en: "%", vi: "%" }, min: 0.1, max: 200 },
    reveal: { en: "About 9% — which is why ice floats.", vi: "Khoảng 9% — vì thế nước đá nổi." },
    fact: {
      en: "Nearly every liquid shrinks as it solidifies. Water doesn't: its molecules lock into an open hexagonal lattice with holes in it. So ice floats, lakes freeze from the top down, and the water underneath stays liquid all winter with everything alive in it. A quirk of one molecule's shape is why life survives the cold.",
      vi: "Gần như mọi chất lỏng đều co lại khi hoá rắn. Nước thì không: các phân tử khoá vào một mạng lục giác rỗng. Vì vậy nước đá nổi, hồ đóng băng từ trên xuống, và lớp nước bên dưới vẫn lỏng suốt mùa đông cùng mọi sinh vật trong đó. Một điều kỳ lạ trong hình dạng của một phân tử là lý do sự sống sống sót qua giá lạnh.",
    },
    source: "Density of ice 0.917 g/cm³ vs water 1.00 g/cm³",
    carry: { en: "Look at an ice cube in a glass: it floats because of a hole in a lattice.", vi: "Nhìn viên đá trong ly: nó nổi được là nhờ những lỗ trống trong mạng tinh thể." },
  },
  {
    id: "m-glass", domain: "matter", level: 2,
    ask: { en: "Old cathedral windows are thicker at the bottom. Is the glass slowly flowing?", vi: "Kính nhà thờ cổ dày hơn ở phía dưới. Có phải kính đang chảy chậm?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Yes — glass is a very slow liquid", vi: "Đúng — kính là chất lỏng chảy rất chậm" },
      { en: "No — it was made uneven and set that way", vi: "Không — tấm kính vốn đã không đều khi làm ra" },
      { en: "Only in summer, above 30°C", vi: "Chỉ khi trời nóng trên 30°C" },
    ] },
    reveal: { en: "No. Medieval panes were simply uneven, and fitted thick edge down.", vi: "Không. Kính thời trung cổ vốn không đều, và được lắp với cạnh dày xuống dưới." },
    fact: {
      en: "The beloved story is wrong. Glass is an amorphous solid: its atoms are frozen in a disordered arrangement, but they are frozen. At room temperature the flow would take longer than the age of the universe — by a stupendous margin. What is true is stranger: glass has no melting point, only a gradual softening.",
      vi: "Câu chuyện quen thuộc ấy sai. Kính là chất rắn vô định hình: các nguyên tử bị đông cứng trong một sắp xếp hỗn độn, nhưng vẫn là đông cứng. Ở nhiệt độ phòng, để kính chảy được cần thời gian dài hơn tuổi vũ trụ rất nhiều lần. Điều có thật còn lạ hơn: kính không có điểm nóng chảy, nó chỉ mềm dần.",
    },
    source: "Zanotto, American Journal of Physics 66 (1998)",
    carry: { en: "Name one 'fact' you've repeated without ever checking.", vi: "Gọi tên một 'sự thật' bạn vẫn kể lại mà chưa từng kiểm chứng." },
  },
  {
    id: "m-diamond", domain: "matter", level: 3,
    ask: { en: "How deep inside the Earth do natural diamonds form?", vi: "Kim cương tự nhiên hình thành ở độ sâu nào trong lòng đất?" },
    guess: { kind: "number", answer: 150, unit: { en: "km deep", vi: "km sâu" }, min: 0.1, max: 6000 },
    reveal: { en: "About 150 km down, over billions of years.", vi: "Khoảng 150 km, trong hàng tỷ năm." },
    fact: {
      en: "Diamond and pencil graphite are the same element: carbon. Only the arrangement differs. Diamonds need roughly 150 km of depth, 1,100°C and 50,000 atmospheres, then a violent kimberlite eruption to carry them up fast enough that they don't turn back into graphite on the way. At the surface, every diamond is slowly, imperceptibly doing just that.",
      vi: "Kim cương và ruột bút chì là cùng một nguyên tố: carbon. Chỉ khác cách sắp xếp. Kim cương cần độ sâu khoảng 150 km, 1.100°C và áp suất 50.000 atm, rồi cần một vụ phun kimberlite dữ dội đưa nó lên đủ nhanh để không kịp biến lại thành than chì. Trên mặt đất, mọi viên kim cương đều đang làm đúng điều đó — chậm đến mức không ai thấy.",
    },
    source: "Kimberlite petrology; diamond stability field",
    carry: { en: "Hold a pencil: same atoms, different arrangement, different world.", vi: "Cầm một cây bút chì: cùng nguyên tử, khác cách sắp xếp, khác cả một thế giới." },
  },

  // ---------- The cell ----------
  {
    id: "c-count", domain: "cell", level: 1,
    ask: { en: "How many cells are in your body right now?", vi: "Cơ thể bạn lúc này có bao nhiêu tế bào?" },
    guess: { kind: "number", answer: 3.7e13, unit: { en: "cells", vi: "tế bào" }, min: 1e6, max: 1e18 },
    reveal: { en: "About 37 trillion (37,000,000,000,000).", vi: "Khoảng 37 nghìn tỷ (37.000.000.000.000)." },
    fact: {
      en: "Counted organ by organ rather than guessed: about 37.2 trillion. Some 330 billion of them are replaced every day — roughly 1% of you. Red blood cells last four months, gut lining cells about five days. The 'you' of a year ago is largely gone as material; what stayed was the pattern and the memory.",
      vi: "Con số này được đếm theo từng cơ quan chứ không phải ước chừng: khoảng 37,2 nghìn tỷ. Mỗi ngày có chừng 330 tỷ tế bào được thay mới — khoảng 1% con người bạn. Hồng cầu sống bốn tháng, tế bào niêm mạc ruột chỉ năm ngày. 'Bạn' của một năm trước gần như đã đi hết về mặt vật chất; thứ ở lại là cái khuôn và ký ức.",
    },
    source: "Bianconi et al., Annals of Human Biology 40 (2013)",
    carry: { en: "1% of you is new since yesterday. Decide what that 1% is for.", vi: "1% con người bạn là mới so với hôm qua. Quyết xem 1% ấy dùng để làm gì." },
  },
  {
    id: "c-atp", domain: "cell", level: 2,
    ask: { en: "How many kilograms of ATP — the cell's energy currency — does your body make and spend in a day?", vi: "Mỗi ngày cơ thể bạn tạo ra và tiêu hết bao nhiêu kilogram ATP — 'đồng tiền năng lượng' của tế bào?" },
    guess: { kind: "number", answer: 50, unit: { en: "kg", vi: "kg" }, min: 0.001, max: 5000 },
    reveal: { en: "Roughly your own body weight — about 50 kg.", vi: "Xấp xỉ cân nặng của chính bạn — khoảng 50 kg." },
    fact: {
      en: "Your body holds only about 50 grams of ATP at any moment. It is spent and rebuilt roughly a thousand times a day, so the turnover approaches your own weight. Resting costs this. Thinking costs this. You are not a thing that has energy; you are a flame that keeps its shape by burning steadily.",
      vi: "Trong cơ thể bạn bất cứ lúc nào cũng chỉ có khoảng 50 gram ATP. Nó được tiêu rồi tái tạo khoảng một nghìn lần mỗi ngày, nên tổng lượng luân chuyển gần bằng cân nặng của bạn. Nằm yên cũng tốn. Suy nghĩ cũng tốn. Bạn không phải một vật có năng lượng; bạn là ngọn lửa giữ được hình dạng nhờ cháy đều.",
    },
    source: "Alberts et al., Molecular Biology of the Cell",
    carry: { en: "Eat one meal today slowly enough to notice it is fuel.", vi: "Hôm nay ăn một bữa chậm đủ để thấy rằng đó là nhiên liệu." },
  },
  {
    id: "c-mito", domain: "cell", level: 3,
    ask: { en: "What were the mitochondria in your cells originally?", vi: "Ty thể trong tế bào bạn ban đầu vốn là gì?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "A part of the first cells, always there", vi: "Một bộ phận vốn có của tế bào từ đầu" },
      { en: "Free-living bacteria, swallowed and kept", vi: "Vi khuẩn sống tự do, bị nuốt vào rồi giữ lại" },
      { en: "Viruses that settled down", vi: "Virus rồi ở lại luôn" },
    ] },
    reveal: { en: "Bacteria — swallowed about 1.5 billion years ago and never digested.", vi: "Vi khuẩn — bị nuốt vào khoảng 1,5 tỷ năm trước và không bị tiêu hoá." },
    fact: {
      en: "Mitochondria still keep their own circular DNA, their own ribosomes, and they divide on their own schedule. Every complex living thing descends from one truce between two cells that could have been a meal. And you inherited yours only from your mother: an unbroken line of cells running back through every mother before her.",
      vi: "Ty thể đến nay vẫn giữ ADN vòng riêng, ribosome riêng, và tự phân chia theo nhịp của mình. Mọi sinh vật phức tạp đều là con cháu của một thoả hiệp giữa hai tế bào mà lẽ ra đã là bữa ăn của nhau. Và ty thể của bạn chỉ thừa hưởng từ mẹ: một dòng tế bào không đứt đoạn chạy ngược qua từng người mẹ trước đó.",
    },
    source: "Endosymbiotic theory — Margulis (1967); mitochondrial DNA",
    carry: { en: "Your mitochondria came from your mother, and hers from her mother. Call one of them.", vi: "Ty thể của bạn đến từ mẹ, của mẹ đến từ bà. Gọi cho một trong hai người." },
  },

  // ---------- Your body ----------
  {
    id: "b-heart", domain: "body", level: 1,
    ask: { en: "How many litres of blood does your heart pump in a day?", vi: "Mỗi ngày tim bạn bơm bao nhiêu lít máu?" },
    guess: { kind: "number", answer: 7000, unit: { en: "litres", vi: "lít" }, min: 10, max: 1e7 },
    reveal: { en: "About 7,000 litres — a small swimming pool.", vi: "Khoảng 7.000 lít — bằng một bể bơi nhỏ." },
    fact: {
      en: "About 5 litres a minute at rest, 1,440 minutes a day, from a fist-sized muscle that has never once stopped to rest since a few weeks after you were conceived. It will beat roughly 2.5 billion times in a lifetime. The same 5 litres go round and round: your whole blood supply laps you about once a minute.",
      vi: "Khoảng 5 lít mỗi phút khi nghỉ, nhân với 1.440 phút, từ một khối cơ to bằng nắm tay chưa từng ngừng nghỉ kể từ vài tuần sau khi bạn được thụ thai. Cả đời nó đập khoảng 2,5 tỷ lần. Vẫn là 5 lít ấy chạy vòng quanh: toàn bộ máu trong người đi hết một vòng chừng mỗi phút.",
    },
    source: "Cardiac output ≈ 5 L/min × 1,440 min",
    carry: { en: "Put a hand on your chest and count ten beats without doing anything else.", vi: "Đặt tay lên ngực và đếm mười nhịp, không làm gì khác." },
  },
  {
    id: "b-microbes", domain: "body", level: 2,
    ask: { en: "For every cell of your own, how many bacteria live in and on you?", vi: "Cứ một tế bào của bạn thì có bao nhiêu vi khuẩn sống trong và trên người bạn?" },
    guess: { kind: "number", answer: 1.3, unit: { en: "bacteria per cell", vi: "vi khuẩn / tế bào" }, min: 0.01, max: 1000 },
    reveal: { en: "About 1.3 — not the ten you may have heard.", vi: "Khoảng 1,3 — không phải con số mười vẫn được kể." },
    fact: {
      en: "The famous '10 bacteria to 1 human cell' came from a 1972 back-of-envelope estimate that nobody rechecked for forty years. A careful 2016 count put it near 1.3 to 1 — about 38 trillion bacteria, most of them in the colon, weighing roughly 200 grams in total. Still a crowd, still not a majority, and now actually measured.",
      vi: "Con số nổi tiếng '10 vi khuẩn trên 1 tế bào người' xuất phát từ một ước lượng nháp năm 1972 mà suốt bốn mươi năm không ai kiểm lại. Một phép đếm cẩn thận năm 2016 cho tỷ lệ gần 1,3 trên 1 — khoảng 38 nghìn tỷ vi khuẩn, phần lớn ở đại tràng, tổng cộng nặng chừng 200 gram. Vẫn là một đám đông, nhưng không còn là đa số, và giờ đã thật sự được đo.",
    },
    source: "Sender, Fuchs & Milo, PLoS Biology 14 (2016)",
    carry: { en: "Eat something fermented today and consider who you are feeding.", vi: "Hôm nay ăn một món lên men và nghĩ xem bạn đang cho ai ăn." },
  },
  {
    id: "b-nerve", domain: "body", level: 3,
    ask: { en: "How fast does the fastest signal travel along your nerves?", vi: "Tín hiệu nhanh nhất chạy trên dây thần kinh của bạn với tốc độ bao nhiêu?" },
    guess: { kind: "number", answer: 120, unit: { en: "m/s", vi: "m/s" }, min: 0.1, max: 3e8 },
    reveal: { en: "About 120 m/s — 430 km/h.", vi: "Khoảng 120 m/s — tức 430 km/h." },
    fact: {
      en: "Fast, but nothing like electricity in a wire (which runs near light speed). A nerve impulse is a chemical wave of ions, leaping between gaps in a fatty sheath. That is why a stubbed toe reaches you a noticeable instant later, and why your brain has to predict the world rather than report it: by the time news arrives, it is already old.",
      vi: "Nhanh, nhưng không hề giống điện chạy trong dây (gần bằng tốc độ ánh sáng). Xung thần kinh là một làn sóng hoá học của các ion, nhảy qua các khe trên lớp vỏ myelin. Vì thế khi vấp ngón chân, cảm giác đến chậm hơn một nhịp thấy rõ, và vì thế não phải dự đoán thế giới chứ không chỉ tường thuật: lúc tin đến nơi thì nó đã cũ.",
    },
    source: "Conduction velocity of myelinated Aα fibres",
    carry: { en: "Touch your toe and your nose at once; they arrive together, though they shouldn't.", vi: "Chạm ngón chân và mũi cùng lúc; chúng đến cùng nhau, dù lẽ ra không thể." },
  },

  // ---------- The brain ----------
  {
    id: "n-neurons", domain: "brain", level: 1,
    ask: { en: "How many neurons are in a human brain?", vi: "Não người có bao nhiêu nơ-ron?" },
    guess: { kind: "number", answer: 8.6e10, unit: { en: "neurons", vi: "nơ-ron" }, min: 1e6, max: 1e15 },
    reveal: { en: "About 86 billion — not the 100 billion usually quoted.", vi: "Khoảng 86 tỷ — không phải con số 100 tỷ hay được nhắc." },
    fact: {
      en: "A Brazilian team dissolved whole brains into a uniform 'soup' and counted nuclei: 86 billion neurons, plus about 85 billion other cells. The round '100 billion' had been passed from textbook to textbook with no source behind it. Sixteen billion of them sit in the cortex — more than any other animal, and that, not brain size, is what stands out.",
      vi: "Một nhóm nghiên cứu Brazil hoà tan cả bộ não thành một thứ 'súp' đồng nhất rồi đếm nhân tế bào: 86 tỷ nơ-ron, cộng khoảng 85 tỷ tế bào khác. Con số tròn '100 tỷ' đã được chép từ sách này sang sách khác mà không ai dẫn nguồn. Trong đó 16 tỷ nằm ở vỏ não — nhiều hơn mọi loài vật khác, và chính điều đó, chứ không phải kích thước não, mới là điều đặc biệt.",
    },
    source: "Azevedo et al., Journal of Comparative Neurology 513 (2009)",
    carry: { en: "Check one number you believe about yourself for its source.", vi: "Thử truy nguồn một con số bạn vẫn tin về chính mình." },
  },
  {
    id: "n-energy", domain: "brain", level: 2,
    ask: { en: "The brain is 2% of your weight. What share of your energy does it use?", vi: "Não chiếm 2% trọng lượng cơ thể. Nó dùng bao nhiêu phần trăm năng lượng?" },
    guess: { kind: "number", answer: 20, unit: { en: "%", vi: "%" }, min: 0.5, max: 100 },
    reveal: { en: "About 20% — ten times its share by weight.", vi: "Khoảng 20% — gấp mười lần tỷ lệ trọng lượng." },
    fact: {
      en: "Around 20 watts, the draw of a dim light bulb, running the most complex object known. Most of it goes not to thinking hard but to the baseline hum: keeping 86 billion cells poised at the edge of firing. Hard concentration adds only a few percent. Tiredness after a day of thinking is mostly control and attention, not calories.",
      vi: "Khoảng 20 watt, bằng một bóng đèn mờ, để vận hành vật thể phức tạp nhất mà ta biết. Phần lớn không dành cho việc nghĩ căng, mà cho tiếng ù nền: giữ 86 tỷ tế bào luôn ở sát ngưỡng phát xung. Tập trung cao độ chỉ thêm vài phần trăm. Mệt sau một ngày động não chủ yếu là mệt vì phải kiểm soát và chú ý, không phải vì hết calo.",
    },
    source: "Human cerebral metabolic rate (~20 W of ~100 W resting)",
    carry: { en: "Your tiredness tonight is attention, not fuel. Rest accordingly.", vi: "Cái mệt tối nay là mệt chú ý, không phải thiếu nhiên liệu. Hãy nghỉ cho đúng kiểu." },
  },
  {
    id: "n-sleep", domain: "brain", level: 3,
    ask: { en: "What does the brain do in deep sleep that it cannot do while you are awake?", vi: "Trong giấc ngủ sâu, não làm được việc gì mà lúc thức không làm được?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Nothing — it simply idles", vi: "Không gì cả — nó chỉ nghỉ" },
      { en: "Flush waste out with fluid through widened gaps", vi: "Rửa chất thải bằng dịch chảy qua các khe nở rộng" },
      { en: "Cool itself down to about 30°C", vi: "Hạ nhiệt độ xuống khoảng 30°C" },
    ] },
    reveal: { en: "It washes itself: the gaps between cells widen and fluid flushes waste out.", vi: "Nó tự rửa: khe giữa các tế bào nở ra và dịch cuốn chất thải đi." },
    fact: {
      en: "In deep sleep the space between brain cells opens by around 60%, and cerebrospinal fluid is pumped through, carrying off metabolic debris — including the amyloid-beta linked to Alzheimer's. The system mostly runs when you are unconscious. Sleep is not the brain switching off; it is the one shift when the cleaning can be done.",
      vi: "Trong giấc ngủ sâu, khoảng trống giữa các tế bào não mở rộng chừng 60%, và dịch não tuỷ được bơm qua, cuốn theo cặn chuyển hoá — trong đó có amyloid-beta liên quan đến Alzheimer. Hệ thống này gần như chỉ chạy khi bạn mất ý thức. Ngủ không phải là não tắt đi; đó là ca trực duy nhất để dọn dẹp.",
    },
    source: "Xie et al., Science 342 (2013) — glymphatic clearance",
    carry: { en: "Set tonight's bedtime now, before the evening decides for you.", vi: "Đặt giờ đi ngủ tối nay ngay bây giờ, trước khi buổi tối quyết định thay bạn." },
  },

  // ---------- Evolution ----------
  {
    id: "e-banana", domain: "evolution", level: 1,
    ask: { en: "How long ago did you and a banana last share an ancestor?", vi: "Bạn và một quả chuối có tổ tiên chung lần cuối cách đây bao lâu?" },
    guess: { kind: "number", answer: 1500, unit: { en: "million years", vi: "triệu năm" }, min: 1, max: 4000 },
    reveal: { en: "About 1.5 billion years ago.", vi: "Khoảng 1,5 tỷ năm trước." },
    fact: {
      en: "Plants and animals split from a single-celled ancestor roughly 1.5 billion years ago — and you still run about half the same core genes, because the machinery for copying DNA and burning sugar was solved once and never replaced. Everything alive today is the same age as everything else: an unbroken line, never once interrupted, back to the start.",
      vi: "Thực vật và động vật tách ra từ một tổ tiên đơn bào khoảng 1,5 tỷ năm trước — vậy mà bạn vẫn dùng chung chừng một nửa số gene lõi, vì cách sao chép ADN và đốt đường đã được giải xong một lần rồi không thay nữa. Mọi sinh vật đang sống hôm nay đều cùng tuổi với nhau: một dòng không đứt đoạn, chưa từng gián đoạn một lần, chạy ngược về khởi đầu.",
    },
    source: "Molecular-clock estimates for the plant–animal divergence",
    carry: { en: "Eat a fruit and greet a very distant cousin.", vi: "Ăn một miếng trái cây và chào một người họ hàng rất xa." },
  },
  {
    id: "e-chimp", domain: "evolution", level: 2,
    ask: { en: "How much of your DNA do you share with a chimpanzee?", vi: "Bạn giống tinh tinh bao nhiêu phần trăm ADN?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "About 85%", vi: "Khoảng 85%" },
      { en: "About 98.8%", vi: "Khoảng 98,8%" },
      { en: "About 99.9%", vi: "Khoảng 99,9%" },
    ] },
    reveal: { en: "About 98.8% — and 99.9% with any other human.", vi: "Khoảng 98,8% — và 99,9% với bất kỳ người nào khác." },
    fact: {
      en: "The 1.2% difference is mostly in when and how strongly genes switch on, not in which genes exist. Meanwhile any two humans differ by about 0.1% — and more genetic variation sits inside a single African population than between continents. The categories people build their prejudices on are not written in the genome.",
      vi: "1,2% khác biệt ấy chủ yếu nằm ở chỗ gene bật lúc nào và mạnh ra sao, chứ không phải ở việc có gene nào. Trong khi đó hai người bất kỳ chỉ khác nhau khoảng 0,1% — và mức đa dạng di truyền bên trong một quần thể châu Phi còn lớn hơn giữa các châu lục. Những phân loại mà người ta dựng định kiến lên không hề được viết trong bộ gene.",
    },
    source: "Chimpanzee Sequencing and Analysis Consortium, Nature 437 (2005)",
    carry: { en: "0.1% apart. Be a little gentler with one stranger today.", vi: "Chỉ khác nhau 0,1%. Hôm nay dịu dàng hơn một chút với một người lạ." },
  },
  {
    id: "e-birds", domain: "evolution", level: 3,
    ask: { en: "What is the closest living relative of Tyrannosaurus rex?", vi: "Loài còn sống nào là họ hàng gần nhất của khủng long bạo chúa T. rex?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "The crocodile", vi: "Cá sấu" },
      { en: "The chicken — birds are dinosaurs", vi: "Con gà — chim chính là khủng long" },
      { en: "The komodo dragon", vi: "Rồng Komodo" },
    ] },
    reveal: { en: "Birds. They are not descended from dinosaurs; they are dinosaurs.", vi: "Chim. Chúng không phải hậu duệ của khủng long — chúng chính là khủng long." },
    fact: {
      en: "Birds are theropods, the same branch as T. rex: hollow bones, wishbone, air sacs, feathers, brooding on nests. Feathers came long before flight, probably for warmth and display. The great extinction 66 million years ago did not end the dinosaurs — one small feathered lineage walked through it, and about 11,000 species are still singing outside your window.",
      vi: "Chim thuộc nhóm theropod, cùng nhánh với T. rex: xương rỗng, xương đòn chạc, túi khí, lông vũ, ấp trứng trong tổ. Lông vũ có trước khi biết bay rất lâu, có lẽ để giữ ấm và khoe mẽ. Vụ đại tuyệt chủng 66 triệu năm trước không kết liễu khủng long — một nhánh nhỏ có lông đã đi qua được, và khoảng 11.000 loài vẫn đang hót ngoài cửa sổ nhà bạn.",
    },
    source: "Avian phylogenetics; feathered theropod fossils",
    carry: { en: "Find a bird today and look at its feet.", vi: "Hôm nay tìm một con chim và nhìn vào đôi chân nó." },
  },

  // ---------- Plants ----------
  {
    id: "p-trees", domain: "plants", level: 1,
    ask: { en: "How many trees are there on Earth?", vi: "Trên Trái Đất có bao nhiêu cây?" },
    guess: { kind: "number", answer: 3.04e12, unit: { en: "trees", vi: "cây" }, min: 1e8, max: 1e16 },
    reveal: { en: "About 3 trillion — roughly 400 for every person.", vi: "Khoảng 3 nghìn tỷ — chừng 400 cây cho mỗi người." },
    fact: {
      en: "Mapped from half a million ground plots plus satellites, the count came out eight times higher than anyone had estimated — and also showed that human beings have removed roughly 46% of the world's trees since farming began, and still fell about 15 billion a year against 5 billion regrown. A bigger number, and a worse story.",
      vi: "Dựng từ nửa triệu ô mẫu thực địa cộng ảnh vệ tinh, con số đếm được cao gấp tám lần mọi ước lượng trước đó — nhưng cũng cho thấy loài người đã lấy đi khoảng 46% số cây trên thế giới từ khi biết trồng trọt, và mỗi năm vẫn chặt chừng 15 tỷ cây so với 5 tỷ cây mọc lại. Con số lớn hơn, nhưng câu chuyện tệ hơn.",
    },
    source: "Crowther et al., Nature 525 (2015)",
    carry: { en: "Walk past one tree slowly enough to see which way its branches turn.", vi: "Đi ngang một cái cây đủ chậm để thấy cành nó rẽ về hướng nào." },
  },
  {
    id: "p-mass", domain: "plants", level: 2,
    ask: { en: "Where does most of a tree's mass come from?", vi: "Phần lớn khối lượng của một cái cây đến từ đâu?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "From the soil it grows in", vi: "Từ đất nơi nó mọc" },
      { en: "From the air — carbon pulled out of CO₂", vi: "Từ không khí — carbon rút ra từ khí CO₂" },
      { en: "From the water it drinks", vi: "Từ nước nó hút lên" },
    ] },
    reveal: { en: "From the air. A tree is mostly captured sky.", vi: "Từ không khí. Một cái cây phần lớn là bầu trời đã được giữ lại." },
    fact: {
      en: "Jan Baptist van Helmont grew a willow in a weighed pot for five years: the tree gained 74 kg, the soil lost 57 grams. He concluded water — half right. The carbon comes from CO₂ in the air, pulled apart by sunlight. A log in your hands is mostly air that a leaf caught and would not let go.",
      vi: "Jan Baptist van Helmont trồng một cây liễu trong chậu đất đã cân, suốt năm năm: cây nặng thêm 74 kg, đất chỉ hụt 57 gram. Ông kết luận là nhờ nước — đúng một nửa. Carbon đến từ CO₂ trong không khí, được ánh nắng tách ra. Khúc gỗ trên tay bạn phần lớn là không khí mà một chiếc lá đã bắt được và không chịu buông.",
    },
    source: "van Helmont's willow experiment (c. 1640); photosynthesis",
    carry: { en: "Breathe out near a leaf. You just handed it material.", vi: "Thở ra gần một chiếc lá. Bạn vừa đưa cho nó vật liệu." },
  },
  {
    id: "p-height", domain: "plants", level: 3,
    ask: { en: "How tall is the tallest living tree?", vi: "Cây cao nhất đang sống cao bao nhiêu?" },
    guess: { kind: "number", answer: 116, unit: { en: "m", vi: "m" }, min: 5, max: 2000 },
    reveal: { en: "116 m — a redwood named Hyperion.", vi: "116 m — một cây cù tùng tên Hyperion." },
    fact: {
      en: "There is no pump in a tree. Water is pulled up in unbroken threads by leaves evaporating at the top, held together by water's own stickiness. Past roughly 120–130 m the thread snaps into vapour and the top leaves starve. Hyperion is within a few metres of the physical ceiling for life on land.",
      vi: "Trong cây không có cái bơm nào cả. Nước được kéo lên thành những sợi liền mạch nhờ lá bốc hơi ở ngọn, gắn với nhau bằng chính lực hút giữa các phân tử nước. Vượt quá khoảng 120–130 m thì sợi nước đứt thành hơi và lá trên ngọn chết khát. Hyperion chỉ còn cách cái trần vật lý của sự sống trên cạn vài mét.",
    },
    source: "Koch et al., Nature 428 (2004); Hyperion, 115.9 m",
    carry: { en: "Drink a glass of water and notice it went up without a pump too.", vi: "Uống một ly nước và để ý: nó cũng đi lên mà không cần cái bơm nào." },
  },

  // ---------- Animals ----------
  {
    id: "a-tern", domain: "animals", level: 1,
    ask: { en: "How far does an Arctic tern fly in one year?", vi: "Nhàn Bắc Cực bay bao xa trong một năm?" },
    guess: { kind: "number", answer: 71000, unit: { en: "km", vi: "km" }, min: 100, max: 1e7 },
    reveal: { en: "About 71,000 km — pole to pole and back.", vi: "Khoảng 71.000 km — từ cực này sang cực kia rồi quay lại." },
    fact: {
      en: "Tracked with tags weighing 1.4 grams, terns were found to fly a zigzag of about 71,000 km a year, chasing summer from the Arctic to the Antarctic. Over a thirty-year life that is three round trips to the Moon. A bird of 100 grams sees more daylight than any other animal alive.",
      vi: "Được gắn thẻ định vị nặng 1,4 gram, loài nhàn này bay một đường zíc-zắc khoảng 71.000 km mỗi năm, đuổi theo mùa hè từ Bắc Cực xuống Nam Cực. Trong đời ba mươi năm, quãng đường ấy bằng ba lần đi về Mặt Trăng. Một con chim nặng 100 gram nhìn thấy nhiều ánh ngày hơn bất kỳ loài vật nào đang sống.",
    },
    source: "Egevang et al., PNAS 107 (2010)",
    carry: { en: "Count how far you moved today. Then forgive yourself.", vi: "Thử tính hôm nay bạn đã đi bao xa. Rồi tha thứ cho mình." },
  },
  {
    id: "a-humming", domain: "animals", level: 2,
    ask: { en: "How fast does a hummingbird's heart beat in flight?", vi: "Tim chim ruồi đập bao nhiêu nhịp mỗi phút khi bay?" },
    guess: { kind: "number", answer: 1200, unit: { en: "beats/min", vi: "nhịp/phút" }, min: 10, max: 100000 },
    reveal: { en: "About 1,200 beats a minute — 20 a second.", vi: "Khoảng 1.200 nhịp mỗi phút — 20 nhịp mỗi giây." },
    fact: {
      en: "It lives so close to starvation that a cold night would kill it, so it does something strange: every night it enters torpor, dropping its body temperature and its heartbeat to about 50, becoming nearly dead until dawn. The smaller the animal, the faster it burns — and most mammals, large or small, get roughly the same billion heartbeats.",
      vi: "Nó sống sát ngưỡng chết đói đến mức một đêm lạnh cũng đủ giết, nên nó làm một việc kỳ lạ: mỗi đêm rơi vào trạng thái ngủ đông ngắn, hạ thân nhiệt và nhịp tim xuống còn khoảng 50, gần như chết cho tới sáng. Con vật càng nhỏ thì cháy càng nhanh — và hầu hết động vật có vú, lớn hay bé, đều được chừng một tỷ nhịp tim như nhau.",
    },
    source: "Hummingbird torpor and cardiac physiology",
    carry: { en: "Take one breath at a quarter of your usual speed.", vi: "Thở một hơi với tốc độ bằng một phần tư bình thường." },
  },
  {
    id: "a-octopus", domain: "animals", level: 3,
    ask: { en: "How is an octopus's nervous system arranged?", vi: "Hệ thần kinh của bạch tuộc được sắp xếp thế nào?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "One brain, like ours", vi: "Một bộ não, như chúng ta" },
      { en: "A central brain plus one in every arm", vi: "Một não trung tâm cộng một não ở mỗi cánh tay" },
      { en: "No brain, only nerves", vi: "Không có não, chỉ có dây thần kinh" },
    ] },
    reveal: { en: "Nine brains — and two thirds of its neurons are in the arms.", vi: "Chín bộ não — và hai phần ba nơ-ron nằm ở các cánh tay." },
    fact: {
      en: "A severed octopus arm can still reach, grasp and pass food toward where a mouth would be. The central brain seems to give an intention and let each arm solve the problem on its own. It is an intelligence built on a completely different plan from ours, from an ancestor 600 million years back — the closest thing to meeting a mind from another planet.",
      vi: "Một cánh tay bạch tuộc bị cắt rời vẫn có thể với, chộp và đưa thức ăn về phía lẽ ra có cái miệng. Não trung tâm dường như chỉ nêu ý định rồi để từng cánh tay tự giải quyết. Đó là một trí khôn dựng theo bản vẽ hoàn toàn khác của chúng ta, từ một tổ tiên chung cách đây 600 triệu năm — gần với việc gặp một trí tuệ ngoài hành tinh nhất mà ta có được.",
    },
    source: "Hochner, Current Biology; octopus peripheral nervous system",
    carry: { en: "Let your hands do one task today without supervising them.", vi: "Hôm nay để đôi tay làm một việc mà không giám sát chúng." },
  },

  // ---------- The ocean ----------
  {
    id: "o-oxygen", domain: "ocean", level: 1,
    ask: { en: "What share of the oxygen you breathe comes from the ocean?", vi: "Bao nhiêu phần trăm oxy bạn thở đến từ đại dương?" },
    guess: { kind: "number", answer: 50, unit: { en: "%", vi: "%" }, min: 1, max: 100 },
    reveal: { en: "At least half.", vi: "Ít nhất một nửa." },
    fact: {
      en: "Not from forests but from plankton drifting in the top sunlit layer. A single genus, Prochlorococcus — unknown to science until 1986, and the most abundant photosynthetic organism on Earth — may supply around a fifth of it. Every other breath you take was made by something too small to see, in water you may never have swum in.",
      vi: "Không phải từ rừng mà từ sinh vật phù du trôi ở tầng nước mặt có nắng. Riêng một chi tên Prochlorococcus — khoa học chưa biết đến trước năm 1986, và là sinh vật quang hợp nhiều nhất Trái Đất — có thể cung cấp khoảng một phần năm. Cứ hai hơi thở của bạn thì một hơi do thứ nhỏ đến mức không nhìn thấy làm ra, trong vùng nước có thể bạn chưa từng bơi qua.",
    },
    source: "NOAA; Chisholm et al. on Prochlorococcus (1988)",
    carry: { en: "Take one breath and thank something invisible.", vi: "Thở một hơi và cảm ơn một thứ vô hình." },
  },
  {
    id: "o-deep", domain: "ocean", level: 2,
    ask: { en: "How deep is the deepest point of the ocean?", vi: "Điểm sâu nhất của đại dương sâu bao nhiêu?" },
    guess: { kind: "number", answer: 10935, unit: { en: "m", vi: "m" }, min: 100, max: 100000 },
    reveal: { en: "10,935 m — Challenger Deep in the Mariana Trench.", vi: "10.935 m — vực Challenger trong rãnh Mariana." },
    fact: {
      en: "Deeper than Everest is tall, with a pressure of about 1,100 atmospheres — a tonne on every square centimetre. More people have walked on the Moon than have been down there. And when they got there they found snailfish, shrimp, and a plastic bag.",
      vi: "Sâu hơn chiều cao đỉnh Everest, áp suất khoảng 1.100 atm — mỗi centimet vuông chịu một tấn. Số người từng đặt chân lên Mặt Trăng còn nhiều hơn số người từng xuống đến đó. Và khi xuống tới nơi, người ta tìm thấy cá ốc, tôm, và một cái túi nilon.",
    },
    source: "Challenger Deep, 2020 sonar and crewed-dive measurements",
    carry: { en: "Refuse one piece of single-use plastic today.", vi: "Hôm nay từ chối một món nhựa dùng một lần." },
  },
  {
    id: "o-conveyor", domain: "ocean", level: 3,
    ask: { en: "A water molecule sinks in the North Atlantic. How long before it surfaces again?", vi: "Một phân tử nước chìm xuống ở Bắc Đại Tây Dương. Bao lâu nữa nó mới trồi lên lại?" },
    guess: { kind: "number", answer: 1000, unit: { en: "years", vi: "năm" }, min: 0.1, max: 100000 },
    reveal: { en: "About a thousand years.", vi: "Khoảng một nghìn năm." },
    fact: {
      en: "Cold salty water sinks near Greenland and creeps along the sea floor around the globe before rising in the Pacific — one lap of the great conveyor, roughly a millennium. Water surfacing today last saw the sky around the time Lý Thái Tổ moved the capital to Thăng Long. The ocean's memory is a thousand years long, which is also how long our mistakes in it last.",
      vi: "Nước lạnh và mặn chìm xuống gần Greenland rồi bò dọc đáy biển vòng quanh địa cầu trước khi trồi lên ở Thái Bình Dương — một vòng của băng chuyền đại dương, chừng một thiên niên kỷ. Nước trồi lên hôm nay lần cuối thấy bầu trời vào quãng thời Lý Thái Tổ dời đô về Thăng Long. Trí nhớ của đại dương dài một nghìn năm, và sai lầm ta gây ra trong đó cũng kéo dài chừng ấy.",
    },
    source: "Thermohaline circulation; radiocarbon ventilation ages",
    carry: { en: "Think of one thing you are doing now whose effects outlive you.", vi: "Nghĩ về một việc bạn đang làm mà hệ quả của nó sống lâu hơn bạn." },
  },

  // ---------- The Earth ----------
  {
    id: "g-plates", domain: "earth", level: 1,
    ask: { en: "How much wider does the Atlantic Ocean get each year?", vi: "Mỗi năm Đại Tây Dương rộng thêm bao nhiêu?" },
    guess: { kind: "number", answer: 2.5, unit: { en: "cm/year", vi: "cm/năm" }, min: 0.01, max: 1000 },
    reveal: { en: "About 2.5 cm — the speed your fingernails grow.", vi: "Khoảng 2,5 cm — bằng tốc độ móng tay bạn mọc." },
    fact: {
      en: "The ground is moving under you at the pace of a growing nail, and it never stops. In 200 million years that slowness built an ocean. Nothing in geology is dramatic per year; it is relentless. The same arithmetic applies to a practice: 2.5 cm a day is nothing, and in a decade it is a sea.",
      vi: "Mặt đất dưới chân bạn đang trôi với tốc độ móng tay mọc, và không bao giờ ngừng. Trong 200 triệu năm, cái chậm ấy đã dựng nên cả một đại dương. Trong địa chất, không có gì kịch tính tính theo năm; chỉ có sự bền bỉ. Phép tính ấy cũng đúng với một thói quen: 2,5 cm mỗi ngày chẳng là gì, mười năm sau là cả một biển.",
    },
    source: "GPS geodesy of Mid-Atlantic Ridge spreading",
    carry: { en: "Choose one thing to do at 2.5 cm a day for the next month.", vi: "Chọn một việc để làm với tốc độ 2,5 cm mỗi ngày trong tháng tới." },
  },
  {
    id: "g-age", domain: "earth", level: 2,
    ask: { en: "How old is the Earth?", vi: "Trái Đất bao nhiêu tuổi?" },
    guess: { kind: "number", answer: 4540, unit: { en: "million years", vi: "triệu năm" }, min: 1, max: 100000 },
    reveal: { en: "4.54 billion years — known to within 1%.", vi: "4,54 tỷ năm — sai số dưới 1%." },
    fact: {
      en: "Clair Patterson measured it in 1956 from lead isotopes in a meteorite. To do it he had to build the world's first ultra-clean laboratory, because lead was everywhere — and that discovery led him to spend the rest of his life fighting to get lead out of petrol. One careful measurement of the past changed the air children breathe.",
      vi: "Clair Patterson đo được con số này năm 1956 từ đồng vị chì trong một mảnh thiên thạch. Để làm được, ông phải dựng phòng thí nghiệm siêu sạch đầu tiên trên thế giới, vì chì có ở khắp nơi — và chính phát hiện đó khiến ông dành phần đời còn lại để đấu tranh loại chì khỏi xăng. Một phép đo cẩn thận về quá khứ đã đổi bầu không khí mà trẻ con đang thở.",
    },
    source: "Patterson, Geochimica et Cosmochimica Acta (1956)",
    carry: { en: "Notice one careful, boring piece of work that protects you daily.", vi: "Để ý một công việc tỉ mỉ, buồn tẻ nào đó đang bảo vệ bạn mỗi ngày." },
  },
  {
    id: "g-hole", domain: "earth", level: 3,
    ask: { en: "How deep is the deepest hole humans have ever drilled?", vi: "Cái lỗ sâu nhất con người từng khoan sâu bao nhiêu?" },
    guess: { kind: "number", answer: 12262, unit: { en: "m", vi: "m" }, min: 10, max: 1e6 },
    reveal: { en: "12,262 m — 0.2% of the way to the centre.", vi: "12.262 m — bằng 0,2% quãng đường tới tâm Trái Đất." },
    fact: {
      en: "The Kola Superdeep Borehole took nineteen years and stopped in 1992 because at 180°C the rock behaved like plastic and kept closing the hole. On an apple, that depth would not get through the skin. Everything we know about the deep Earth comes from earthquakes, not from looking.",
      vi: "Giếng siêu sâu Kola mất mười chín năm và dừng lại năm 1992 vì ở 180°C đá hành xử như nhựa dẻo và cứ khép lỗ khoan lại. Trên một quả táo, độ sâu ấy còn chưa qua khỏi lớp vỏ. Mọi điều ta biết về lòng sâu Trái Đất đều đến từ sóng động đất, không phải từ việc nhìn thấy.",
    },
    source: "Kola Superdeep Borehole SG-3 (1970–1992)",
    carry: { en: "Most of what you know about anything deep is inference. Hold that lightly.", vi: "Phần lớn điều bạn biết về những gì sâu kín đều là suy luận. Hãy giữ nó nhẹ tay." },
  },

  // ---------- Climate ----------
  {
    id: "k-co2", domain: "climate", level: 1,
    ask: { en: "How much CO₂ is in the air today, in parts per million?", vi: "Hiện trong không khí có bao nhiêu CO₂, tính theo phần triệu (ppm)?" },
    guess: { kind: "number", answer: 425, unit: { en: "ppm", vi: "ppm" }, min: 10, max: 10000 },
    reveal: { en: "About 425 ppm — it was 280 before 1800.", vi: "Khoảng 425 ppm — trước năm 1800 là 280." },
    fact: {
      en: "Charles Keeling began measuring on a Hawaiian volcano in 1958 and found a line that climbs every year, with a saw-tooth wobble: the northern hemisphere's forests inhaling each summer and exhaling each autumn. You can see the planet breathe in the graph. The last time the air held this much CO₂, there were no humans anywhere.",
      vi: "Charles Keeling bắt đầu đo trên một núi lửa ở Hawaii năm 1958 và tìm ra một đường đi lên đều đặn mỗi năm, với răng cưa nhấp nhô: rừng bắc bán cầu hít vào mỗi mùa hè và thở ra mỗi mùa thu. Nhìn vào đồ thị, bạn thấy cả hành tinh đang thở. Lần gần nhất không khí chứa ngần này CO₂, loài người còn chưa xuất hiện ở đâu cả.",
    },
    source: "NOAA / Scripps, Mauna Loa Keeling curve",
    carry: { en: "Find today's number at gml.noaa.gov/ccgg/trends and see where it sits.", vi: "Tra con số hôm nay ở gml.noaa.gov/ccgg/trends và xem nó đang ở đâu." },
  },
  {
    id: "k-ocean", domain: "climate", level: 2,
    ask: { en: "Of all the extra heat trapped by greenhouse gases, how much goes into the ocean?", vi: "Trong toàn bộ lượng nhiệt dư do khí nhà kính giữ lại, bao nhiêu phần trăm đi vào đại dương?" },
    guess: { kind: "number", answer: 90, unit: { en: "%", vi: "%" }, min: 1, max: 100 },
    reveal: { en: "About 90%. The air gets only a few percent.", vi: "Khoảng 90%. Không khí chỉ nhận vài phần trăm." },
    fact: {
      en: "Water holds a thousand times more heat than air for the same volume, so the ocean has been quietly absorbing nearly all of it — which is why the air has warmed only ~1.3°C so far. That is a loan, not a gift: the heat is still there, raising sea level simply by expanding, and it comes due over centuries.",
      vi: "Cùng một thể tích, nước giữ nhiệt gấp cả nghìn lần không khí, nên đại dương đã lặng lẽ hút gần hết — và vì thế đến nay không khí mới ấm lên khoảng 1,3°C. Đó là khoản vay, không phải quà tặng: nhiệt vẫn còn đó, làm mực nước biển dâng chỉ bằng cách nở ra, và sẽ phải trả dần trong nhiều thế kỷ.",
    },
    source: "IPCC AR6 WG1, Earth's energy budget",
    carry: { en: "The slow parts of a system hide the damage. Where else is that true for you?", vi: "Phần chậm của một hệ thống luôn che giấu thiệt hại. Điều đó còn đúng ở đâu trong đời bạn?" },
  },
  {
    id: "k-fraction", domain: "climate", level: 3,
    ask: { en: "What share of the air is CO₂?", vi: "CO₂ chiếm bao nhiêu phần trăm không khí?" },
    guess: { kind: "choice", answer: 0, options: [
      { en: "0.04% — four parts in ten thousand", vi: "0,04% — bốn phần mười nghìn" },
      { en: "About 4%", vi: "Khoảng 4%" },
      { en: "About 21%", vi: "Khoảng 21%" },
    ] },
    reveal: { en: "0.04%. Tiny — and decisive.", vi: "0,04%. Bé tí — và mang tính quyết định." },
    fact: {
      en: "Nitrogen and oxygen make up 99% of the air and are both invisible to infrared: heat passes straight through them. CO₂, water vapour and methane are bent-shaped enough to absorb it. John Tyndall measured this in 1859. Without that 0.04% the Earth would average about −18°C. Small fractions can hold the whole balance; that is not a reason to dismiss them.",
      vi: "Nitơ và oxy chiếm 99% không khí và đều trong suốt với tia hồng ngoại: nhiệt xuyên thẳng qua chúng. CO₂, hơi nước và metan có hình dạng gấp khúc đủ để hấp thụ nhiệt. John Tyndall đã đo điều này từ năm 1859. Không có 0,04% ấy, nhiệt độ trung bình Trái Đất sẽ khoảng −18°C. Những tỷ lệ bé xíu có thể giữ cả thế cân bằng; đó không phải lý do để xem thường chúng.",
    },
    source: "Tyndall (1859), infrared absorption of gases",
    carry: { en: "Name the 0.04% in your day that decides the temperature of it.", vi: "Gọi tên cái 0,04% trong ngày của bạn quyết định nhiệt độ cả ngày." },
  },

  // ---------- The sky ----------
  {
    id: "s-sunlight", domain: "astronomy", level: 1,
    ask: { en: "How long does sunlight take to reach your skin?", vi: "Ánh nắng mất bao lâu để chạm tới da bạn?" },
    guess: { kind: "number", answer: 8.3, unit: { en: "minutes", vi: "phút" }, min: 0.01, max: 10000 },
    reveal: { en: "8 minutes 20 seconds from the Sun's surface.", vi: "8 phút 20 giây tính từ bề mặt Mặt Trời." },
    fact: {
      en: "But the energy in that light was made in the core, and took tens of thousands of years to stumble out — absorbed and re-emitted countless times through dense plasma. The warmth on your face left the core before the last ice age ended. The sunlight is eight minutes old; the sunshine is older than agriculture.",
      vi: "Nhưng năng lượng trong tia nắng ấy được sinh ra ở lõi, và mất hàng chục nghìn năm mới lần mò thoát ra — bị hấp thụ rồi phát lại vô số lần qua lớp plasma dày đặc. Hơi ấm trên mặt bạn đã rời lõi từ trước khi kỷ băng hà cuối cùng kết thúc. Tia nắng thì tám phút tuổi; còn nắng thì già hơn cả nghề nông.",
    },
    source: "149.6 million km ÷ c; photon diffusion time in the solar interior",
    carry: { en: "Stand in the sun for 20 seconds and let something ancient land on you.", vi: "Đứng dưới nắng 20 giây và để một thứ rất cổ xưa rơi xuống người bạn." },
  },
  {
    id: "s-moon", domain: "astronomy", level: 2,
    ask: { en: "How much further away does the Moon move each year?", vi: "Mỗi năm Mặt Trăng ra xa thêm bao nhiêu?" },
    guess: { kind: "number", answer: 3.8, unit: { en: "cm/year", vi: "cm/năm" }, min: 0.001, max: 10000 },
    reveal: { en: "3.8 cm — measured by bouncing lasers off Apollo mirrors.", vi: "3,8 cm — đo bằng cách bắn laser vào gương do Apollo để lại." },
    fact: {
      en: "Tides drag on a spinning Earth, the Earth's rotation slows, and the lost momentum pushes the Moon outward. Days are getting longer by about 1.7 milliseconds a century; 400 million years ago a day was 22 hours, and corals from then have the growth rings to prove it. In time, total eclipses will end — we live in the era when the discs still match.",
      vi: "Thuỷ triều níu lấy Trái Đất đang quay, làm nó quay chậm lại, và phần động lượng mất đi đẩy Mặt Trăng ra xa. Ngày đang dài thêm khoảng 1,7 phần nghìn giây mỗi thế kỷ; 400 triệu năm trước một ngày chỉ 22 giờ, và san hô thời đó còn giữ vân tăng trưởng làm bằng chứng. Rồi sẽ đến lúc không còn nhật thực toàn phần — ta đang sống đúng thời mà hai cái đĩa vẫn còn vừa khít nhau.",
    },
    source: "Lunar laser ranging off the Apollo retroreflectors",
    carry: { en: "Look at the Moon tonight: it is as close as it will ever be again.", vi: "Tối nay nhìn Mặt Trăng: nó đang gần nhất so với mọi lần về sau." },
  },
  {
    id: "s-stars", domain: "astronomy", level: 3,
    ask: { en: "How many stars can the naked eye see in the whole sky, from a dark place?", vi: "Ở nơi trời tối, mắt thường thấy được bao nhiêu ngôi sao trên toàn bầu trời?" },
    guess: { kind: "number", answer: 9000, unit: { en: "stars", vi: "ngôi sao" }, min: 10, max: 1e9 },
    reveal: { en: "About 9,000 in total; some 4,500 at any one time.", vi: "Khoảng 9.000 tất cả; chừng 4.500 vào mỗi thời điểm." },
    fact: {
      en: "Fewer than most people guess — the galaxy holds hundreds of billions, but only the nearest few thousand are bright enough. From a city, light pollution leaves you fewer than a hundred. About 80% of humanity now lives under skies too bright to see the Milky Way, including nearly everyone in Vietnam's cities. It is still there, above the glow.",
      vi: "Ít hơn phần lớn mọi người đoán — thiên hà có hàng trăm tỷ ngôi sao, nhưng chỉ vài nghìn ngôi gần nhất là đủ sáng. Từ thành phố, ô nhiễm ánh sáng chỉ để lại cho bạn chưa tới một trăm. Khoảng 80% nhân loại nay sống dưới bầu trời quá sáng để nhìn thấy dải Ngân Hà, trong đó gần như toàn bộ cư dân đô thị Việt Nam. Nó vẫn ở đó, phía trên quầng sáng.",
    },
    source: "Yale Bright Star Catalogue (mag ≤ 6.5); Falchi et al., Science Advances (2016)",
    carry: { en: "Go outside tonight and count how many you can actually see.", vi: "Tối nay ra ngoài và đếm xem bạn thật sự thấy được bao nhiêu ngôi." },
  },

  // ---------- The universe ----------
  {
    id: "u-age", domain: "cosmos", level: 1,
    ask: { en: "How old is the universe?", vi: "Vũ trụ bao nhiêu tuổi?" },
    guess: { kind: "number", answer: 13800, unit: { en: "million years", vi: "triệu năm" }, min: 10, max: 1e6 },
    reveal: { en: "13.8 billion years, known to about 0.3%.", vi: "13,8 tỷ năm, sai số khoảng 0,3%." },
    fact: {
      en: "Read off the oldest light there is: a faint microwave glow from when the universe first turned transparent, 380,000 years in. That glow is still arriving from every direction, and about 1% of the static on an old untuned television was it. We dated the universe by listening to its first moment of quiet.",
      vi: "Con số được đọc ra từ thứ ánh sáng cổ nhất: quầng vi sóng mờ từ lúc vũ trụ lần đầu trở nên trong suốt, 380.000 năm sau khởi đầu. Quầng sáng ấy vẫn đang tới từ mọi hướng, và khoảng 1% hạt nhiễu trên màn hình tivi analog dò sai kênh chính là nó. Ta định tuổi vũ trụ bằng cách lắng nghe khoảnh khắc yên lặng đầu tiên của nó.",
    },
    source: "Planck 2018 cosmological parameters",
    carry: { en: "You are 0.0000006% as old as this. Spend an hour well anyway.", vi: "Bạn chỉ bằng 0,0000006% tuổi ấy. Dù vậy, hãy dùng một giờ cho tử tế." },
  },
  {
    id: "u-dark", domain: "cosmos", level: 2,
    ask: { en: "How much of the universe is made of ordinary matter — atoms, the stuff of stars and people?", vi: "Bao nhiêu phần trăm vũ trụ là vật chất thông thường — nguyên tử, thứ làm nên sao và con người?" },
    guess: { kind: "number", answer: 5, unit: { en: "%", vi: "%" }, min: 0.01, max: 100 },
    reveal: { en: "About 5%. The rest is dark matter (27%) and dark energy (68%).", vi: "Khoảng 5%. Phần còn lại là vật chất tối (27%) và năng lượng tối (68%)." },
    fact: {
      en: "Everything every telescope has ever seen is the 5%. The other 95% is named, measured by its pull and its push, and otherwise unidentified — we know how much there is and nothing about what it is. The honest state of physics is that we have carefully mapped our own ignorance, which is a real kind of progress.",
      vi: "Tất cả những gì mọi kính thiên văn từng nhìn thấy chỉ là 5% ấy. 95% còn lại đã được đặt tên, được đo qua lực hút và lực đẩy của nó, và ngoài ra vẫn vô danh — ta biết nó nhiều bao nhiêu mà không biết nó là gì. Trạng thái trung thực của vật lý là: ta đã vẽ bản đồ cẩn thận cho chính sự không biết của mình, và đó cũng là một dạng tiến bộ thật sự.",
    },
    source: "Planck 2018; galaxy rotation curves; supernova cosmology",
    carry: { en: "Say 'I don't know' once today where you'd normally bluff.", vi: "Hôm nay nói 'mình không biết' một lần ở chỗ bạn thường nói liều." },
  },
  {
    id: "u-iron", domain: "cosmos", level: 3,
    ask: { en: "Where was the iron in your blood made?", vi: "Sắt trong máu bạn được tạo ra ở đâu?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "In the Earth's core", vi: "Trong lõi Trái Đất" },
      { en: "Inside massive stars, and released when they died", vi: "Trong lòng các ngôi sao lớn, và thoát ra khi chúng chết" },
      { en: "By the Sun, early on", vi: "Do Mặt Trời tạo ra, từ thuở ban đầu" },
    ] },
    reveal: { en: "In stars that died before the Sun was born.", vi: "Trong những ngôi sao đã chết trước khi Mặt Trời ra đời." },
    fact: {
      en: "Hydrogen and helium came from the Big Bang. Everything else — the carbon in your cells, the oxygen you breathe, the calcium in your bones, the iron carrying oxygen in your blood — was forged inside stars and scattered when they exploded. The atoms in your right hand may have come from a different star than those in your left.",
      vi: "Hydro và heli đến từ Vụ Nổ Lớn. Mọi thứ khác — carbon trong tế bào, oxy bạn thở, canxi trong xương, sắt chở oxy trong máu — đều được rèn bên trong các ngôi sao và vung ra khi chúng nổ. Nguyên tử ở bàn tay phải của bạn có thể đến từ một ngôi sao khác với nguyên tử ở bàn tay trái.",
    },
    source: "Burbidge, Burbidge, Fowler & Hoyle, Reviews of Modern Physics (1957)",
    carry: { en: "Hold both hands up. Two different stars, one person.", vi: "Giơ cả hai bàn tay lên. Hai ngôi sao khác nhau, một con người." },
  },

  // ---------- Numbers ----------
  {
    id: "t-birthday", domain: "math", level: 1,
    ask: { en: "How many people must be in a room for a 50% chance that two share a birthday?", vi: "Cần bao nhiêu người trong một phòng để xác suất có hai người trùng ngày sinh đạt 50%?" },
    guess: { kind: "number", answer: 23, unit: { en: "people", vi: "người" }, min: 2, max: 400 },
    reveal: { en: "Just 23. At 70 people it is 99.9%.", vi: "Chỉ 23. Đến 70 người thì xác suất là 99,9%." },
    fact: {
      en: "Intuition answers about 180, because you picture people being compared to you. But 23 people make 253 different pairs, and only one pair needs to match. Most of our surprise at coincidence is this mistake: we count the ways something could happen to us, not the ways it could happen at all.",
      vi: "Trực giác trả lời khoảng 180, vì ta hình dung mọi người được so với chính mình. Nhưng 23 người tạo ra 253 cặp khác nhau, và chỉ cần một cặp trùng là đủ. Phần lớn sự kinh ngạc của ta trước trùng hợp đều từ lỗi này: ta đếm số cách điều đó xảy ra với mình, chứ không đếm số cách nó có thể xảy ra nói chung.",
    },
    source: "The birthday problem",
    carry: { en: "Next coincidence you meet, ask how many chances it really had.", vi: "Lần tới gặp một trùng hợp, hãy hỏi nó thật sự đã có bao nhiêu cơ hội." },
  },
  {
    id: "t-fold", domain: "math", level: 2,
    ask: { en: "If you could keep folding a sheet of paper in half, how many folds to reach the Moon?", vi: "Nếu gấp đôi một tờ giấy mãi được, cần bao nhiêu lần gấp để chạm tới Mặt Trăng?" },
    guess: { kind: "number", answer: 42, unit: { en: "folds", vi: "lần gấp" }, min: 3, max: 10000 },
    reveal: { en: "42 folds. (Fold 103 would exceed the observable universe.)", vi: "42 lần. (Gấp 103 lần sẽ vượt quá vũ trụ quan sát được.)" },
    fact: {
      en: "Each fold doubles: 0.1 mm becomes 440,000 km after 42 steps. Doubling feels harmless for the first twenty folds — you are still at a few centimetres — and then it leaves the planet. This is why compound interest, viral spread and quiet habits are all underestimated: they do nothing visible, right up until they do everything.",
      vi: "Mỗi lần gấp là nhân đôi: 0,1 mm thành 440.000 km sau 42 bước. Hai mươi lần đầu, việc nhân đôi có vẻ vô hại — vẫn chỉ vài centimet — rồi nó rời khỏi hành tinh. Đó là lý do lãi kép, lây lan dịch bệnh và những thói quen âm thầm đều bị đánh giá thấp: chúng chẳng làm gì thấy được, cho tới lúc làm tất cả.",
    },
    source: "2⁴² × 0.1 mm ≈ 440,000 km; Moon at 384,400 km",
    carry: { en: "Name one thing you are doubling right now, for better or worse.", vi: "Gọi tên một thứ bạn đang nhân đôi mỗi ngày, theo hướng tốt hoặc xấu." },
  },
  {
    id: "t-deck", domain: "math", level: 3,
    ask: { en: "You shuffle a deck of cards. Has that exact order ever existed before?", vi: "Bạn xào một bộ bài. Thứ tự đúng như vậy đã từng tồn tại trước đây chưa?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Certainly — people have shuffled for centuries", vi: "Chắc chắn rồi — người ta đã xào bài hàng thế kỷ" },
      { en: "Almost certainly never, anywhere", vi: "Gần như chắc chắn là chưa, ở bất cứ đâu" },
      { en: "About fifty-fifty", vi: "Khoảng năm mươi-năm mươi" },
    ] },
    reveal: { en: "Almost certainly never. 52! ≈ 8 × 10⁶⁷.", vi: "Gần như chắc chắn là chưa. 52! ≈ 8 × 10⁶⁷." },
    fact: {
      en: "If every person who ever lived had shuffled a deck once a second since the Big Bang, they would not have covered a measurable fraction of the possibilities. The number of orders exceeds the number of atoms in our galaxy many times over. Every honest shuffle you have ever made was, almost certainly, the first and last time.",
      vi: "Nếu mọi người từng sống đều xào bài mỗi giây kể từ Vụ Nổ Lớn, họ vẫn chưa phủ được một phần đáng kể nào của số khả năng. Số thứ tự có thể có vượt số nguyên tử trong thiên hà ta nhiều lần. Mọi lần xào bài thật sự ngẫu nhiên bạn từng làm, gần như chắc chắn, là lần đầu tiên và cũng là lần cuối cùng.",
    },
    source: "52! = 80,658,175,170,943,878,571,660,636,856,403,766,975,289,505,440,883,277,824,000,000,000,000",
    carry: { en: "Something ordinary today is happening for the only time. Pick it out.", vi: "Hôm nay có một việc bình thường đang xảy ra lần duy nhất. Hãy chỉ ra nó." },
  },

  // ---------- Machines ----------
  {
    id: "w-apollo", domain: "tech", level: 1,
    ask: { en: "How much memory did the computer that flew Apollo 11 to the Moon have?", vi: "Chiếc máy tính đưa Apollo 11 lên Mặt Trăng có bao nhiêu bộ nhớ?" },
    guess: { kind: "number", answer: 76, unit: { en: "KB", vi: "KB" }, min: 1, max: 1e8 },
    reveal: { en: "About 76 KB — 72 KB fixed, 4 KB working.", vi: "Khoảng 76 KB — 72 KB cố định, 4 KB để làm việc." },
    fact: {
      en: "Less than a single photo on your phone, and its memory was literally woven by hand: wires threaded through or around tiny rings by women in a factory, one bit at a time — 'rope memory'. Three minutes before landing it overloaded and threw alarms, and because Margaret Hamilton's team had designed it to drop low-priority work rather than crash, it landed anyway.",
      vi: "Ít hơn một tấm ảnh trên điện thoại bạn, và bộ nhớ ấy được dệt bằng tay theo đúng nghĩa đen: những người thợ nữ luồn dây qua hoặc vòng quanh các vòng từ nhỏ xíu, từng bit một — gọi là 'bộ nhớ dây dệt'. Ba phút trước khi hạ cánh, máy quá tải và báo động liên tục, nhưng vì nhóm của Margaret Hamilton đã thiết kế để nó bỏ bớt việc ưu tiên thấp thay vì sập, con tàu vẫn hạ cánh an toàn.",
    },
    source: "Apollo Guidance Computer: 72 KB rope ROM, 4 KB erasable memory",
    carry: { en: "Constraint is not the enemy of good work. Remove one tool today.", vi: "Sự thiếu thốn không phải kẻ thù của việc làm tốt. Hôm nay bỏ bớt một công cụ." },
  },
  {
    id: "w-transistors", domain: "tech", level: 2,
    ask: { en: "How many transistors are on the main chip of a modern phone?", vi: "Con chip chính của một chiếc điện thoại hiện đại có bao nhiêu transistor?" },
    guess: { kind: "number", answer: 1.9e10, unit: { en: "transistors", vi: "transistor" }, min: 1e3, max: 1e14 },
    reveal: { en: "About 19 billion, in a chip the size of a fingernail.", vi: "Khoảng 19 tỷ, trên con chip to bằng móng tay." },
    fact: {
      en: "Features a few dozen atoms wide, printed by light with a wavelength larger than the features themselves, in machines that cost more than an airliner — and they are made at a rate of billions of chips a year, with yields that would once have been called impossible. It is the most precise mass-manufacturing our species has ever achieved, and it sits in your pocket.",
      vi: "Những chi tiết rộng vài chục nguyên tử, được in bằng ánh sáng có bước sóng còn lớn hơn chính chi tiết ấy, trong những cỗ máy đắt hơn một chiếc máy bay chở khách — vậy mà vẫn làm ra hàng tỷ con chip mỗi năm với tỷ lệ đạt từng bị coi là bất khả thi. Đó là nền sản xuất hàng loạt chính xác nhất loài người từng đạt tới, và nó nằm trong túi bạn.",
    },
    source: "Apple A17 Pro (2023): 19 billion transistors, 3 nm process",
    carry: { en: "Hold your phone and consider you are holding a cathedral.", vi: "Cầm điện thoại lên và nghĩ rằng bạn đang cầm một thánh đường." },
  },
  {
    id: "w-gps", domain: "tech", level: 3,
    ask: { en: "GPS satellite clocks must be corrected for relativity by how much per day?", vi: "Đồng hồ trên vệ tinh GPS phải được hiệu chỉnh vì thuyết tương đối bao nhiêu mỗi ngày?" },
    guess: { kind: "number", answer: 38, unit: { en: "microseconds/day", vi: "micro giây/ngày" }, min: 0.001, max: 1e6 },
    reveal: { en: "38 millionths of a second a day.", vi: "38 phần triệu giây mỗi ngày." },
    fact: {
      en: "Clocks up there run 45 µs/day fast because gravity is weaker, and 7 µs/day slow because they are moving — net 38. Ignore it and your position drifts about 10 km every day. Einstein's theories are not remote: the blue dot on your map is a daily, working proof that time runs at different speeds at different heights.",
      vi: "Đồng hồ trên đó chạy nhanh 45 µs/ngày vì trọng lực yếu hơn, và chậm 7 µs/ngày vì nó đang chuyển động — tổng cộng 38. Bỏ qua con số ấy thì vị trí của bạn lệch khoảng 10 km mỗi ngày. Thuyết tương đối của Einstein không hề xa xôi: cái chấm xanh trên bản đồ là bằng chứng hằng ngày, đang chạy thật, rằng thời gian trôi với tốc độ khác nhau ở những độ cao khác nhau.",
    },
    source: "Ashby, Living Reviews in Relativity (2003)",
    carry: { en: "Your head ages faster than your feet. Minutely, but truly.", vi: "Đầu bạn già nhanh hơn bàn chân. Cực kỳ ít, nhưng là thật." },
  },

  // ---------- History ----------
  {
    id: "h-cleopatra", domain: "history", level: 1,
    ask: { en: "Cleopatra lived closer in time to which of these?", vi: "Cleopatra sống gần về thời gian với sự kiện nào hơn?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "The building of the Great Pyramid", vi: "Lúc xây Kim tự tháp Giza" },
      { en: "The Moon landing", vi: "Lúc con người đặt chân lên Mặt Trăng" },
      { en: "Exactly halfway between them", vi: "Đúng chính giữa hai mốc đó" },
    ] },
    reveal: { en: "The Moon landing — by 500 years.", vi: "Lúc lên Mặt Trăng — gần hơn 500 năm." },
    fact: {
      en: "The Great Pyramid was finished around 2560 BCE, Cleopatra died in 30 BCE, Apollo 11 landed in 1969. So 2,530 years lie behind her and 1,999 ahead. The pyramids were already impossibly ancient monuments to her — tourist sites with graffiti on them. We flatten the past into one undifferentiated 'long ago', and it was never that.",
      vi: "Kim tự tháp lớn hoàn thành khoảng năm 2560 TCN, Cleopatra mất năm 30 TCN, Apollo 11 hạ cánh năm 1969. Vậy là 2.530 năm ở phía sau bà và 1.999 năm ở phía trước. Với bà, kim tự tháp đã là di tích cổ xưa đến khó tin — điểm tham quan có cả hình vẽ bậy trên tường. Ta hay nén quá khứ lại thành một khối 'ngày xưa' đồng nhất, mà nó chưa bao giờ như vậy.",
    },
    source: "Great Pyramid c. 2560 BCE; Cleopatra d. 30 BCE; Apollo 11, 1969",
    carry: { en: "Pick an era you call 'ancient' and look up when it actually was.", vi: "Chọn một thời kỳ bạn vẫn gọi là 'cổ xưa' và tra xem nó thật sự ở năm nào." },
  },
  {
    id: "h-mammoth", domain: "history", level: 2,
    ask: { en: "When the Great Pyramid was being built, woolly mammoths were…", vi: "Khi Kim tự tháp Giza đang được xây, voi ma mút lông xoăn khi đó…" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Extinct for a hundred thousand years", vi: "Đã tuyệt chủng cả trăm nghìn năm" },
      { en: "Still alive, on an island in the Arctic", vi: "Vẫn còn sống, trên một hòn đảo ở Bắc Cực" },
      { en: "Still roaming all of Europe", vi: "Vẫn còn đi khắp châu Âu" },
    ] },
    reveal: { en: "Still alive on Wrangel Island, until about 1650 BCE.", vi: "Vẫn sống trên đảo Wrangel, tới khoảng năm 1650 TCN." },
    fact: {
      en: "A last population survived on an Arctic island long after the mainland herds were gone — through the pyramids, through the first writing, into the age of bronze. Their genomes show the damage of a tiny isolated population. Extinction is rarely a single dramatic moment; it is usually a small group hanging on somewhere, unnoticed, for a very long time.",
      vi: "Một quần thể cuối cùng sống sót trên hòn đảo Bắc Cực rất lâu sau khi các đàn trên đất liền đã biến mất — qua thời kim tự tháp, qua thời chữ viết đầu tiên, vào tận thời đại đồ đồng. Bộ gene của chúng mang dấu vết suy thoái của một quần thể nhỏ bị cô lập. Tuyệt chủng hiếm khi là một khoảnh khắc kịch tính; thường là một nhóm nhỏ bám trụ ở đâu đó, không ai hay, trong rất lâu.",
    },
    source: "Vartanyan et al.; Wrangel Island mammoths, c. 2000–1650 BCE",
    carry: { en: "Something is quietly ending near you right now. Go and look at it.", vi: "Có điều gì đó đang lặng lẽ kết thúc gần bạn lúc này. Hãy đến nhìn nó một lần." },
  },
  {
    id: "h-dongson", domain: "history", level: 3,
    ask: { en: "How old are the Đông Sơn bronze drums?", vi: "Trống đồng Đông Sơn bao nhiêu tuổi?" },
    guess: { kind: "number", answer: 2700, unit: { en: "years", vi: "năm" }, min: 50, max: 100000 },
    reveal: { en: "About 2,700 years — cast from around 700 BCE.", vi: "Khoảng 2.700 năm — đúc từ quãng năm 700 TCN." },
    fact: {
      en: "Cast in one piece by the lost-wax method, in an alloy tuned for sound, by people in the Red River delta who left no writing — their whole record is the surface of these drums: the sun at the centre, herons circling, boats, dancers in feathers, houses on stilts. The Ngọc Lũ drum is a documentary film about a world, told in bronze by its own inhabitants.",
      vi: "Được đúc liền khối bằng kỹ thuật sáp mất, bằng hợp kim pha để kêu vang, bởi những con người ở đồng bằng sông Hồng không để lại chữ viết — toàn bộ thư tịch của họ nằm trên mặt trống: mặt trời ở giữa, đàn chim lạc bay vòng, thuyền, người múa cài lông chim, nhà sàn. Trống Ngọc Lũ là một thước phim tài liệu về cả một thế giới, kể bằng đồng, do chính người trong đó kể.",
    },
    source: "Đông Sơn culture, c. 700 BCE – 100 CE; Ngọc Lũ drum",
    carry: { en: "Look up a photo of the Ngọc Lũ drum face and find the birds.", vi: "Tìm ảnh mặt trống Ngọc Lũ và nhìn ra đàn chim lạc." },
  },

  // ---------- Language ----------
  {
    id: "l-count", domain: "language", level: 1,
    ask: { en: "How many languages are spoken in the world today?", vi: "Hôm nay thế giới có bao nhiêu ngôn ngữ đang được nói?" },
    guess: { kind: "number", answer: 7100, unit: { en: "languages", vi: "ngôn ngữ" }, min: 10, max: 1e6 },
    reveal: { en: "About 7,100 — and roughly 40% are endangered.", vi: "Khoảng 7.100 — và chừng 40% đang có nguy cơ biến mất." },
    fact: {
      en: "Half the world speaks one of just 23 of them. One language falls silent every few months, and with it a way of cutting up the world: its kinship words, its plant names, its directions. Vietnam has 54 recognised peoples and over 100 languages, many with only a few thousand speakers left.",
      vi: "Một nửa thế giới nói một trong vỏn vẹn 23 thứ tiếng. Cứ vài tháng lại có một ngôn ngữ tắt tiếng, và theo nó là một cách chia cắt thế giới: hệ từ xưng hô họ hàng, tên các loài cây, cách chỉ phương hướng. Việt Nam có 54 dân tộc và hơn 100 ngôn ngữ, nhiều thứ tiếng chỉ còn vài nghìn người nói.",
    },
    source: "Ethnologue, 25th–27th editions",
    carry: { en: "Learn one word today in a language spoken near you.", vi: "Hôm nay học một từ trong một thứ tiếng được nói gần nơi bạn sống." },
  },
  {
    id: "l-tones", domain: "language", level: 2,
    ask: { en: "How many tones does Vietnamese have?", vi: "Tiếng Việt có bao nhiêu thanh điệu?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Four", vi: "Bốn" },
      { en: "Six in the northern standard, five in the south", vi: "Sáu theo giọng Bắc chuẩn, năm ở miền Nam" },
      { en: "Nine", vi: "Chín" },
    ] },
    reveal: { en: "Six in the north; the south merges hỏi and ngã into five.", vi: "Sáu ở miền Bắc; miền Nam nhập hỏi và ngã thành năm." },
    fact: {
      en: "Tone is not decoration: ma, má, mà, mả, mã, mạ are six different words. Vietnamese is tonal but its relatives in the Mon-Khmer family mostly are not — the tones grew over a thousand years as final consonants wore away, and the pitch left behind took over the work of telling words apart. A language can grow a new dimension.",
      vi: "Thanh điệu không phải đồ trang trí: ma, má, mà, mả, mã, mạ là sáu từ khác nhau. Tiếng Việt có thanh điệu, nhưng phần lớn họ hàng Môn–Khmer của nó thì không — thanh điệu hình thành qua cả nghìn năm khi các phụ âm cuối mòn đi, và cao độ còn lại đã nhận lấy việc phân biệt từ. Một ngôn ngữ có thể mọc thêm cả một chiều mới.",
    },
    source: "Haudricourt (1954) on the origin of Vietnamese tones",
    carry: { en: "Say ma má mà mả mã mạ aloud once and hear six worlds.", vi: "Đọc to ma má mà mả mã mạ một lần và nghe ra sáu thế giới." },
  },
  {
    id: "l-2000", domain: "language", level: 3,
    ask: { en: "How many word families do you need to follow about 80% of everyday speech?", vi: "Cần bao nhiêu họ từ để hiểu được khoảng 80% lời nói hằng ngày?" },
    guess: { kind: "number", answer: 2000, unit: { en: "word families", vi: "họ từ" }, min: 50, max: 1e6 },
    reveal: { en: "About 2,000. For 98% you need around 8,000.", vi: "Khoảng 2.000. Để đạt 98% thì cần chừng 8.000." },
    fact: {
      en: "Word frequency is brutally lopsided: the commonest 100 words cover about half of everything you hear. That is why the first month of a new language feels miraculous and the third year feels like crawling — you spend it on the long tail, where each new word buys a fraction of a percent. Knowing the shape of the curve makes the crawl bearable.",
      vi: "Tần suất từ lệch đến mức tàn nhẫn: 100 từ thông dụng nhất đã phủ khoảng một nửa những gì bạn nghe. Vì thế tháng đầu học một ngoại ngữ có cảm giác thần kỳ, còn năm thứ ba thì như bò: bạn dành nó cho cái đuôi dài, nơi mỗi từ mới chỉ mua được vài phần trăm của một phần trăm. Biết hình dạng của đường cong khiến việc bò trở nên chịu được.",
    },
    source: "Nation, Canadian Modern Language Review 63 (2006)",
    carry: { en: "Stop measuring a long effort by how it feels this week.", vi: "Đừng đo một nỗ lực dài bằng cảm giác của tuần này." },
  },

  // ---------- Art ----------
  {
    id: "r-cave", domain: "art", level: 1,
    ask: { en: "How old is the oldest known painting of a scene?", vi: "Bức tranh kể chuyện cổ nhất từng được biết bao nhiêu tuổi?" },
    guess: { kind: "number", answer: 51200, unit: { en: "years", vi: "năm" }, min: 100, max: 1e7 },
    reveal: { en: "At least 51,200 years — in a cave on Sulawesi, Indonesia.", vi: "Ít nhất 51.200 năm — trong một hang ở Sulawesi, Indonesia." },
    fact: {
      en: "Three human-like figures with a wild pig: not a decoration but a story, someone telling about something that happened. Dated by laser on the mineral crust above the paint. The oldest known art is not European, it is in Southeast Asia, and storytelling turns out to be at least as old as our oldest surviving pictures.",
      vi: "Ba hình người cùng một con lợn rừng: không phải trang trí mà là một câu chuyện, ai đó đang kể về một việc đã xảy ra. Niên đại được xác định bằng laser trên lớp khoáng phủ trên nét vẽ. Nghệ thuật cổ nhất ta biết không nằm ở châu Âu mà ở Đông Nam Á, và hoá ra việc kể chuyện ít nhất cũng già bằng bức tranh cổ nhất còn lại.",
    },
    source: "Oktaviana et al., Nature 631 (2024), Leang Karampuang",
    carry: { en: "Tell someone a small true story today instead of a fact.", vi: "Hôm nay kể cho ai đó một câu chuyện thật nho nhỏ, thay vì một thông tin." },
  },
  {
    id: "r-flute", domain: "art", level: 2,
    ask: { en: "How old is the oldest known musical instrument?", vi: "Nhạc cụ cổ nhất từng được tìm thấy bao nhiêu tuổi?" },
    guess: { kind: "number", answer: 40000, unit: { en: "years", vi: "năm" }, min: 100, max: 1e7 },
    reveal: { en: "About 40,000 years — a flute of bird bone and mammoth ivory.", vi: "Khoảng 40.000 năm — sáo làm từ xương chim và ngà voi ma mút." },
    fact: {
      en: "Found in caves in southern Germany, with finger holes spaced for a usable scale — people in the last ice age were already shaping sound deliberately. Someone carved a hollow bird bone, drilled it, and played for others in a cold cave. Music is older than farming, older than pottery, older than the wheel.",
      vi: "Được tìm thấy trong các hang ở miền nam nước Đức, với các lỗ bấm đặt cách nhau theo một thang âm dùng được — người của kỷ băng hà cuối đã chủ ý nắn âm thanh. Ai đó đã lấy một khúc xương chim rỗng, khoan lỗ, rồi thổi cho người khác nghe trong hang lạnh. Âm nhạc già hơn nghề nông, già hơn đồ gốm, già hơn bánh xe.",
    },
    source: "Hohle Fels and Geissenklösterle flutes, c. 40,000 BP",
    carry: { en: "Put on one piece of music today and do nothing else while it plays.", vi: "Hôm nay mở một bản nhạc và không làm gì khác trong lúc nó vang lên." },
  },
  {
    id: "r-starry", domain: "art", level: 3,
    ask: { en: "What did physicists find hidden in the swirls of Van Gogh's Starry Night?", vi: "Các nhà vật lý tìm thấy gì ẩn trong những xoáy của bức Đêm đầy sao của Van Gogh?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Nothing — the swirls are random", vi: "Không gì cả — các xoáy chỉ là ngẫu nhiên" },
      { en: "The statistical pattern of real turbulence", vi: "Đúng quy luật thống kê của dòng chảy rối thật" },
      { en: "A hidden self-portrait", vi: "Một bức chân dung tự hoạ ẩn" },
    ] },
    reveal: { en: "Real turbulence — the same scaling found in flowing fluids.", vi: "Đúng quy luật rối thật — cùng kiểu tỷ lệ của dòng chất lỏng." },
    fact: {
      en: "The brightness variations across the swirls follow the statistics Kolmogorov derived for turbulent flow — a mathematics not formulated until fifty years after the painting. Van Gogh painted it from a room in an asylum, by eye. Some kinds of seeing arrive at a truth before any equation does.",
      vi: "Biến thiên độ sáng trên các xoáy tuân theo đúng quy luật thống kê mà Kolmogorov suy ra cho dòng chảy rối — một thứ toán học chỉ được xây dựng năm mươi năm sau bức tranh. Van Gogh vẽ nó từ căn phòng trong nhà thương điên, hoàn toàn bằng mắt. Có những lối nhìn chạm tới sự thật trước cả khi có phương trình nào.",
    },
    source: "Aragón et al., Journal of Mathematical Imaging and Vision (2008)",
    carry: { en: "Look at moving water for a minute without explaining it.", vi: "Nhìn một dòng nước chảy trong một phút mà không giải thích gì cả." },
  },

  // ---------- How we trade ----------
  {
    id: "x-sea", domain: "economy", level: 1,
    ask: { en: "What share of world trade by volume travels by sea?", vi: "Bao nhiêu phần trăm hàng hoá thương mại thế giới đi bằng đường biển?" },
    guess: { kind: "number", answer: 80, unit: { en: "%", vi: "%" }, min: 1, max: 100 },
    reveal: { en: "About 80% — on roughly 100,000 ships.", vi: "Khoảng 80% — trên chừng 100.000 con tàu." },
    fact: {
      en: "Almost everything you own crossed an ocean in a steel box, in a system so cheap that shipping a bicycle from Asia costs less than the taxi ride home with it. The box itself — standardised in the 1950s — may have reshaped the modern economy more than any invention of the same decades. Infrastructure is invisible until it stops.",
      vi: "Gần như mọi thứ bạn sở hữu đều đã vượt một đại dương trong một thùng thép, trong một hệ thống rẻ đến mức chở một chiếc xe đạp từ châu Á còn ít tốn hơn cuốc taxi chở nó về nhà. Chính cái thùng container — được chuẩn hoá từ thập niên 1950 — có lẽ đã định hình lại kinh tế hiện đại nhiều hơn bất kỳ phát minh nào cùng thời. Hạ tầng luôn vô hình cho tới lúc nó ngừng chạy.",
    },
    source: "UNCTAD, Review of Maritime Transport",
    carry: { en: "Pick up one object near you and ask how it got here.", vi: "Cầm một món đồ gần bạn và hỏi nó đã đến đây bằng cách nào." },
  },
  {
    id: "x-72", domain: "economy", level: 2,
    ask: { en: "At 7% a year, how long does money take to double?", vi: "Với lãi 7% mỗi năm, tiền cần bao lâu để gấp đôi?" },
    guess: { kind: "number", answer: 10, unit: { en: "years", vi: "năm" }, min: 0.1, max: 1000 },
    reveal: { en: "About 10 years — the rule of 72 (72 ÷ 7).", vi: "Khoảng 10 năm — quy tắc 72 (72 ÷ 7)." },
    fact: {
      en: "Divide 72 by the annual percent and you get the doubling time, close enough for mental arithmetic: 2% takes 36 years, 10% takes 7. It works for anything that compounds — savings, inflation eating them, a skill practised daily, a population, a debt. One division tells you whether a slow process will matter inside your lifetime.",
      vi: "Lấy 72 chia cho phần trăm mỗi năm là ra thời gian gấp đôi, đủ chính xác để tính nhẩm: 2% mất 36 năm, 10% mất 7 năm. Nó đúng với mọi thứ tăng theo cấp số nhân — tiền tiết kiệm, lạm phát đang ăn mòn nó, một kỹ năng luyện mỗi ngày, dân số, một khoản nợ. Một phép chia cho bạn biết một quá trình chậm có kịp quan trọng trong đời bạn hay không.",
    },
    source: "The rule of 72",
    carry: { en: "Divide 72 by something growing in your life. Read the answer.", vi: "Lấy 72 chia cho một thứ đang tăng trong đời bạn. Đọc kết quả." },
  },
  {
    id: "x-coffee", domain: "economy", level: 3,
    ask: { en: "Where does Vietnam stand in the world's coffee?", vi: "Việt Nam đứng ở đâu trên bản đồ cà phê thế giới?" },
    guess: { kind: "choice", answer: 1, options: [
      { en: "Around tenth", vi: "Khoảng thứ mười" },
      { en: "Second largest exporter, and the biggest robusta grower", vi: "Nước xuất khẩu lớn thứ hai, và trồng robusta nhiều nhất" },
      { en: "Outside the top twenty", vi: "Ngoài top hai mươi" },
    ] },
    reveal: { en: "Second in the world, and about 40% of all robusta.", vi: "Thứ hai thế giới, và khoảng 40% tổng lượng robusta." },
    fact: {
      en: "Almost none of it was there in 1980. Within two decades the Central Highlands went from a few thousand tonnes to millions, and world coffee prices fell hard enough to break farmers in Central America. One country's policy choice reached into villages on the other side of the planet — and the same soil now faces a hotter climate that robusta may not tolerate.",
      vi: "Năm 1980 gần như chưa có gì cả. Trong hai thập kỷ, Tây Nguyên đi từ vài nghìn tấn lên hàng triệu tấn, và giá cà phê thế giới rớt đủ mạnh để làm phá sản nông dân ở Trung Mỹ. Lựa chọn chính sách của một quốc gia đã với tới những ngôi làng ở nửa kia địa cầu — và chính vùng đất ấy giờ đối mặt với khí hậu nóng lên mà cây robusta có thể không chịu nổi.",
    },
    source: "ICO and USDA production statistics",
    carry: { en: "Drink today's cà phê knowing it moved prices in Honduras.", vi: "Uống ly cà phê hôm nay và biết rằng nó từng làm đổi giá ở Honduras." },
  },

  // ---------- The mind ----------
  {
    id: "d-wm", domain: "mind", level: 1,
    ask: { en: "How many separate things can you hold in working memory at once?", vi: "Cùng lúc, trí nhớ làm việc giữ được bao nhiêu thứ riêng biệt?" },
    guess: { kind: "number", answer: 4, unit: { en: "items", vi: "mục" }, min: 1, max: 100 },
    reveal: { en: "About four — not the famous seven.", vi: "Khoảng bốn — không phải con số bảy nổi tiếng." },
    fact: {
      en: "Miller's '7 ± 2' from 1956 counted chunks people could rehearse. Block the rehearsing and the real capacity is close to four. This is why a phone number is grouped, why a good instruction has three steps, and why 'I'll remember it' is usually false. Writing something down is not weakness; it is using the right organ for the job.",
      vi: "Con số '7 ± 2' của Miller năm 1956 đếm những cụm mà người ta kịp nhẩm lại. Chặn việc nhẩm đi thì sức chứa thật chỉ gần bốn. Vì thế số điện thoại mới được chia nhóm, một lời dặn tốt chỉ nên có ba bước, và câu 'để tôi nhớ' thường là sai. Ghi ra giấy không phải yếu kém; đó là dùng đúng cơ quan cho đúng việc.",
    },
    source: "Cowan, Behavioral and Brain Sciences 24 (2001)",
    carry: { en: "Write down the thing you are currently trying to hold in your head.", vi: "Ghi ra giấy cái điều bạn đang cố giữ trong đầu lúc này." },
  },
  {
    id: "d-gorilla", domain: "mind", level: 2,
    ask: { en: "People count basketball passes in a video. A person in a gorilla suit walks through. What share never see it?", vi: "Người xem đếm số đường chuyền bóng rổ trong một video. Một người mặc đồ khỉ đột đi ngang qua. Bao nhiêu phần trăm không hề thấy?" },
    guess: { kind: "number", answer: 50, unit: { en: "%", vi: "%" }, min: 1, max: 100 },
    reveal: { en: "About half — and they insist it wasn't there.", vi: "Khoảng một nửa — và họ quả quyết là không hề có." },
    fact: {
      en: "The gorilla stops, beats its chest, and walks off over nine seconds. Half the viewers, busy counting, see nothing. Worse, almost everyone is certain they would have seen it. Attention is not a floodlight but a narrow beam, and the dark around it does not feel dark — which is exactly why it is dangerous.",
      vi: "Con khỉ đột dừng lại, đấm ngực, rồi đi khỏi, tổng cộng chín giây. Một nửa người xem, đang mải đếm, không thấy gì cả. Tệ hơn, gần như ai cũng tin chắc mình sẽ thấy. Chú ý không phải ngọn đèn pha mà là một tia hẹp, và vùng tối quanh nó không hề có cảm giác tối — chính vì vậy mà nó nguy hiểm.",
    },
    source: "Simons & Chabris, Perception 28 (1999)",
    carry: { en: "Ask someone what they saw today that you missed.", vi: "Hỏi một người xem hôm nay họ thấy gì mà bạn đã bỏ lỡ." },
  },
  {
    id: "d-habit", domain: "mind", level: 3,
    ask: { en: "How long does a new habit take to become automatic?", vi: "Một thói quen mới cần bao lâu để trở thành tự động?" },
    guess: { kind: "number", answer: 66, unit: { en: "days", vi: "ngày" }, min: 1, max: 2000 },
    reveal: { en: "A median of 66 days — ranging from 18 to 254.", vi: "Trung vị 66 ngày — dao động từ 18 đến 254." },
    fact: {
      en: "The famous '21 days' came from a 1960 plastic surgeon's note about patients adjusting to a new face, and was never a study of habits. When it was actually measured, the median was 66 days and the spread enormous. Usefully, missing a single day did not measurably hurt the curve. Consistency matters; perfection turns out not to.",
      vi: "Con số '21 ngày' nổi tiếng bắt nguồn từ ghi chép năm 1960 của một bác sĩ phẫu thuật thẩm mỹ về việc bệnh nhân quen với gương mặt mới, chưa bao giờ là nghiên cứu về thói quen. Khi được đo thật, trung vị là 66 ngày và độ chênh rất lớn. Điều hữu ích: bỏ lỡ một ngày không làm đường cong xấu đi một cách đo được. Sự đều đặn thì quan trọng; sự hoàn hảo thì không.",
    },
    source: "Lally et al., European Journal of Social Psychology 40 (2010)",
    carry: { en: "If you broke a streak recently, start again today — it costs nothing.", vi: "Nếu gần đây bạn đứt một chuỗi, hôm nay bắt đầu lại — không mất gì cả." },
  },
];

export const seedById = (id: string): Seed | undefined => SEEDS.find((s) => s.id === id);

// ---------- Your sky ----------

/** How close the first guess was. The first guess is the one that teaches; later reviews only keep it. */
export type Aim = "bullseye" | "close" | "near" | "far";

export interface Review {
  date: string;
  ok: boolean;
}

export interface Star {
  seedId: string;
  date: string; // the day it was lit
  /** The number guessed, or the option chosen. Null when they asked to be told. */
  guess: number | null;
  aim: Aim;
  note?: string; // what they anchored it to
  carried?: boolean; // the small real-world thing was done
  /** Rung of the review ladder, 0–4. Higher is brighter and comes back less often. */
  box: number;
  due: string; // YYYY-MM-DD
  reviews: Review[];
}

export interface DiscoveryState {
  stars: Star[];
}

export const emptyDiscoveryState = (): DiscoveryState => ({ stars: [] });

/** Days between reviews. A star that is never reviewed stays dim, however bright it was on the day. */
const LADDER = [1, 3, 7, 21, 60];

const addDays = (date: string, days: number): string => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const daysBetween = (from: string, to: string): number =>
  Math.round((new Date(`${to}T12:00:00`).getTime() - new Date(`${from}T12:00:00`).getTime()) / 86400000);

const dueAfter = (box: number, from: string) => addDays(from, LADDER[Math.min(box, LADDER.length - 1)]);

/** Stable 32-bit hash, so "today's seed" is the same on every reload and on both devices. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const starOf = (state: DiscoveryState, seedId: string): Star | undefined =>
  state.stars.find((s) => s.seedId === seedId);

const lit = (state: DiscoveryState) => new Set(state.stars.map((s) => s.seedId));

/**
 * The seed for a given day. Already met today → that same one, so a reload never swaps it.
 * Otherwise: the fields you have visited least come first (so the sky fills out rather than
 * deepening in one corner), easier levels before harder ones inside a field, and `prefer`
 * nudges toward whatever is actually happening today.
 */
export function seedForDay(state: DiscoveryState, today: string, prefer: DomainId[] = []): Seed | null {
  const already = state.stars.find((s) => s.date === today);
  if (already) return seedById(already.seedId) ?? null;

  const done = lit(state);
  const pool = SEEDS.filter((s) => !done.has(s.id));
  if (!pool.length) return null;

  const perDomain = new Map<DomainId, number>();
  state.stars.forEach((s) => {
    const seed = seedById(s.seedId);
    if (seed) perDomain.set(seed.domain, (perDomain.get(seed.domain) ?? 0) + 1);
  });

  const rank = (s: Seed) => [
    (perDomain.get(s.domain) ?? 0) - (prefer.includes(s.domain) ? 1 : 0),
    s.level,
    hash(s.id + today) / 2 ** 32,
  ];
  return [...pool].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  })[0];
}

/** How close a guess landed. On a log scale, because these answers span sixty orders of magnitude. */
export function aimOf(seed: Seed, guess: number | null): Aim {
  if (guess === null) return "far";
  if (seed.guess.kind === "choice") return guess === seed.guess.answer ? "bullseye" : "far";
  const ratio = Math.max(guess / seed.guess.answer, seed.guess.answer / guess);
  return ratio <= 1.3 ? "bullseye" : ratio <= 3 ? "close" : ratio <= 10 ? "near" : "far";
}

/** How far off, as "3× too low" — the honest feedback that makes the next guess better. */
export function offBy(seed: Seed, guess: number): { ratio: number; low: boolean } | null {
  if (seed.guess.kind !== "number") return null;
  const ratio = Math.max(guess / seed.guess.answer, seed.guess.answer / guess);
  return { ratio, low: guess < seed.guess.answer };
}

export function lightStar(state: DiscoveryState, seed: Seed, today: string, guess: number | null): DiscoveryState {
  if (starOf(state, seed.id)) return state;
  const star: Star = { seedId: seed.id, date: today, guess, aim: aimOf(seed, guess), box: 0, due: dueAfter(0, today), reviews: [] };
  return { stars: [...state.stars, star] };
}

const patch = (state: DiscoveryState, seedId: string, fn: (s: Star) => Star): DiscoveryState => ({
  stars: state.stars.map((s) => (s.seedId === seedId ? fn(s) : s)),
});

export const setNote = (state: DiscoveryState, seedId: string, note: string) =>
  patch(state, seedId, (s) => ({ ...s, note: note.trim() || undefined }));

export const setCarried = (state: DiscoveryState, seedId: string, carried: boolean) =>
  patch(state, seedId, (s) => ({ ...s, carried }));

/** A review: right answer climbs the ladder, wrong one drops a rung and comes back tomorrow. */
export const reviewStar = (state: DiscoveryState, seedId: string, today: string, ok: boolean) =>
  patch(state, seedId, (s) => {
    const box = ok ? Math.min(s.box + 1, LADDER.length - 1) : Math.max(s.box - 1, 0);
    return { ...s, box, due: ok ? dueAfter(box, today) : addDays(today, 1), reviews: [...s.reviews, { date: today, ok }] };
  });

/** Stars asking to be relit, oldest due first. Today's own star is never among them. */
export const dueStars = (state: DiscoveryState, today: string): Star[] =>
  state.stars.filter((s) => s.date !== today && s.due <= today).sort((a, b) => (a.due < b.due ? -1 : 1));

/**
 * How brightly a star burns: the rung it has reached, dimmed once it is overdue.
 * Nothing is ever lost — the faintest star is still there, waiting to be relit.
 */
export function glow(star: Star, today: string): number {
  const base = 0.3 + 0.7 * (star.box / (LADDER.length - 1));
  const late = Math.max(0, daysBetween(star.due, today));
  if (!late) return base;
  return Math.max(0.18, base * (1 - Math.min(1, late / 30) * 0.65));
}

/** Where a star sits in the sky: inside its constellation, the same place every time. */
export function starPoint(seedId: string, domain: DomainId, level: number): { x: number; y: number } {
  const d = domainById(domain);
  const h = hash(seedId);
  const angle = ((h % 360) / 360) * Math.PI * 2;
  const radius = 0.018 + level * 0.014 + ((h >>> 9) % 100) / 100 * 0.008;
  // Flattened, so a star never sits on its own constellation's label.
  return { x: d.x + Math.cos(angle) * radius, y: d.y + Math.sin(angle) * radius * 0.78 };
}

export interface DomainProgress {
  domain: Domain;
  lit: number;
  total: number;
}

export function byDomain(state: DiscoveryState): DomainProgress[] {
  const done = lit(state);
  return DOMAINS.map((domain) => ({
    domain,
    lit: SEEDS.filter((s) => s.domain === domain.id && done.has(s.id)).length,
    total: SEEDS.filter((s) => s.domain === domain.id).length,
  }));
}

/** How many days in a row end with a star lit or relit. */
export function streak(state: DiscoveryState, today: string): number {
  const days = new Set<string>();
  state.stars.forEach((s) => {
    days.add(s.date);
    s.reviews.forEach((r) => days.add(r.date));
  });
  let n = 0;
  let day = days.has(today) ? today : addDays(today, -1);
  while (days.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

// ---------- What Claude is told ----------

const answerText = (seed: Seed, lang: Lang): string =>
  seed.guess.kind === "number"
    ? `${seed.guess.answer.toLocaleString("en-US")} ${seed.guess.unit.en}`
    : seed.guess.options[seed.guess.answer][lang];

/**
 * Today's discovery, so a follow-up conversation is built on the catalog's own fact and source
 * rather than on anything recalled loosely. Claude is asked not to go past what is written here.
 */
export function describeDiscovery(seed: Seed, star: Star | undefined, lang: Lang): string {
  const d = domainById(seed.domain);
  const guessed =
    star?.guess == null
      ? "They asked to be told rather than guessing."
      : seed.guess.kind === "choice"
        ? `They chose: "${seed.guess.options[star.guess][lang]}" (${star.aim === "bullseye" ? "right" : "wrong"}).`
        : `They guessed ${star.guess.toLocaleString("en-US")} ${seed.guess.unit.en}; the answer is ${answerText(seed, lang)} (${star.aim}).`;
  return [
    "### Today's discovery (from the app's own catalog)",
    `- Field: ${d.name.en}`,
    `- The question: ${seed.ask.en}`,
    `- The answer: ${seed.reveal.en} — ${answerText(seed, lang)}`,
    `- What the catalog says: ${seed.fact.en}`,
    `- Source: ${seed.source}`,
    `- ${guessed}`,
    star?.note ? `- What they wrote about it: ${star.note.slice(0, 600)}` : "",
    `- The small thing to carry into the day: ${seed.carry.en}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** A short line about their sky, for the daily reading. */
export function describeSky(state: DiscoveryState, today: string): string {
  if (!state.stars.length) return "";
  const fields = byDomain(state).filter((d) => d.lit > 0);
  const due = dueStars(state, today).length;
  return [
    "### Their sky of discoveries",
    `- ${state.stars.length} of ${SEEDS.length} stars lit, across ${fields.length} fields; ${streak(state, today)}-day streak.`,
    due ? `- ${due} star(s) have dimmed and are waiting to be reviewed.` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Fields that fit what today is actually like, so the sky follows the weather and the moon. */
export function fittingDomains(now: {
  moonIllumination?: number;
  tempMax?: number | null;
  rainMm?: number | null;
  aqi?: number | null;
  kp?: number | null;
}): DomainId[] {
  const out: DomainId[] = [];
  if ((now.moonIllumination ?? 0) > 0.92) out.push("astronomy", "cosmos");
  if ((now.kp ?? 0) >= 5) out.push("astronomy", "quantum");
  if ((now.tempMax ?? 0) >= 34) out.push("climate", "body");
  if ((now.rainMm ?? 0) >= 5) out.push("ocean", "matter");
  if ((now.aqi ?? 0) >= 100) out.push("climate", "plants");
  return out;
}
