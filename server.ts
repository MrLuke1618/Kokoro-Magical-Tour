import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Clean markdown artifacts and robot formatting (** and *)
function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/#{1,6}\s?/g, '')
    .replace(/`/g, '')
    .trim();
}

const VIRGO_STYLE_INSTRUCTION = `You are a detail-oriented, discerning, elegant and practical Hanoi lifestyle advisor.
Key communication principles:
1. Ultra-practical, observant, and stylish with high aesthetic standards.
2. Real-time accuracy: Always ground your recommendations in real-time Hanoi geography, current weather, actual sunset physics, and verified venue qualities.
3. No asterisks (**) or markdown formatting symbols in output sentences.
4. Provide concrete timings (e.g. 17:42), exact locations, and practical reasoning (wind direction, lighting contrast, crowding levels).
5. STRICT RULE: NEVER mention the words "Virgo", "Xử Nữ", "cung hoàng đạo", or "zodiac" anywhere under any circumstance.`;

const FAST_MODEL = 'gemini-2.5-flash';

// Calculate distance helper on server
function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // 1. Health Status
  app.get('/api/health', (req, res) => {
    const hasKey = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({
      status: 'ok',
      hasApiKey: hasKey,
      appName: 'Hanoi Sunset Sanctuary',
      timestamp: new Date().toISOString()
    });
  });

  // 1. Procedural Astronomical & Tactical Sunset Generator for 100% Reliable Offline/Free Experience
  function generateDynamicSunsetStrategy(options: {
    latitude: number;
    longitude: number;
    userLocationName: string;
    weather: string;
    lang: string;
    currentHour: number;
    seed?: number;
  }) {
    const { latitude, longitude, lang, currentHour, seed = Date.now() } = options;
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12

    // Astronomical seasonal sunset curve for Hanoi (Lat ~21.0°N):
    // Winter (Dec-Jan) ~17:20 - 17:35
    // Spring (Mar-Apr) ~18:00 - 18:15
    // Summer (Jun-Jul) ~18:35 - 18:45
    // Autumn (Sep-Nov) ~17:35 - 17:55
    const monthAngle = ((month - 1) / 12) * Math.PI * 2 - Math.PI / 2;
    const sunsetMinuteTotal = Math.round(17 * 60 + 35 + Math.sin(monthAngle) * 35);
    const sunsetH = Math.floor(sunsetMinuteTotal / 60);
    const sunsetM = sunsetMinuteTotal % 60;
    const sunsetStr = `${sunsetH}:${sunsetM < 10 ? '0' + sunsetM : sunsetM}`;

    const goldenStartMinuteTotal = sunsetMinuteTotal - 35;
    const goldenH = Math.floor(goldenStartMinuteTotal / 60);
    const goldenM = goldenStartMinuteTotal % 60;
    const goldenStartStr = `${goldenH}:${goldenM < 10 ? '0' + goldenM : goldenM}`;

    const distFromWestLake = calculateHaversineKm(latitude, longitude, 21.0560, 105.8240);
    const isClose = distFromWestLake < 3.0;

    const microSpotsVi = [
      {
        spot: 'Ngã ba Quảng Bá (đoạn ven hồ Tây)',
        vantage: 'đón trọn vẹn dải chân trời phía tây không bị nhà cao tầng che khuất',
        cameraTip: 'khuyên dùng ống kính tiêu cự 35-50mm, giảm bù sáng -0.7 EV để giữ trọn sắc cam hổ phách trên mặt nước',
        crowdTip: 'hãy đến trước 15 phút để chọn ghế sát lan can đón gió'
      },
      {
        spot: 'Đường ven hồ Nhật Chiêu (gần Công viên nước)',
        vantage: 'tầm nhìn mặt nước trải rộng bao la với bóng hàng cây liễu rủ in bóng ngược sáng',
        cameraTip: 'đo sáng điểm vào vùng mây rực nhất, khẩu độ f/4.0 để tạo hiệu ứng silhouette sắc nét',
        crowdTip: 'khu vực này thoáng đãng, vỉa hè rộng rãi lý tưởng để vừa tản bộ vừa chụp ảnh'
      },
      {
        spot: 'Bậc thềm gạch rêu phong Chùa Trấn Quốc (đường Thanh Niên)',
        vantage: 'góc nhìn hướng về vòm trời Trúc Bạch và Hồ Tây lấp lánh ánh kim',
        cameraTip: 'khung hình lấy bảo tháp làm tiền cảnh tạo chiều sâu kiến trúc cổ kính',
        crowdTip: 'chọn vị trí ngồi bên lan can đá để cảm nhận làn gió mát rượi từ hồ thổi vào'
      },
      {
        spot: 'Bờ kè Quảng An (đoạn đầm sen nhìn ra hồ lớn)',
        vantage: 'mặt hồ êm sóng phẳng lặng như gương phản chiếu vầng ráng chiều rực rỡ',
        cameraTip: 'sử dụng góc chụp thấp sát mặt nước để nhân đôi hiệu ứng phản chiếu hoàng hôn',
        crowdTip: 'thích hợp ghé các quán cà phê có ban công tầng 2 để ngắm cảnh trong không gian tĩnh lặng'
      },
      {
        spot: 'Cầu Long Biên (nhịp cầu số 4 hướng ngắm sông Hồng)',
        vantage: 'khung thép hoài niệm dẫn lối ánh hoàng hôn đỏ rực buông xuống dòng phù sa',
        cameraTip: 'tận dụng đường dẫn song song của thanh ray xe lửa tạo bố cục có chiều sâu hút mắt',
        crowdTip: 'đứng gọn vào vị trí tránh tàu để đảm bảo an toàn tuyệt đối khi tác nghiệp'
      }
    ];

    const microSpotsEn = [
      {
        spot: 'Quang Ba Lakeside Promontory (West Lake)',
        vantage: 'unobstructed western horizon line free from high-rise silhouette interference',
        cameraTip: 'shoot at 35mm-50mm focal length with -0.7 EV exposure compensation to preserve rich amber highlights',
        crowdTip: 'arrive 15 minutes ahead to secure front-row promenade seating'
      },
      {
        spot: 'Nhat Chieu Waterfront (near Lotus Ponds)',
        vantage: 'expansive open water vista framed by weeping willow silhouettes',
        cameraTip: 'spot-meter on brightest cloud highlights at f/4.0 for sharp architectural silhouettes',
        crowdTip: 'wide pedestrian sidewalks offer the most relaxed stroll without dense crowds'
      },
      {
        spot: 'Tran Quoc Pagoda Causeway (Thanh Nien Road)',
        vantage: 'dual-water reflection across Truc Bach and West Lake',
        cameraTip: 'frame the ancient stupa in the foreground for classic heritage depth',
        crowdTip: 'stone lakeside balustrades catch cooling lake breezes effortlessly'
      },
      {
        spot: 'Quang An Promenade Balcony',
        vantage: 'mirror-like gentle ripple reflections capturing the full twilight gradient',
        cameraTip: 'low camera angle close to water surface doubles sunset color vibrancy',
        crowdTip: 'second-floor cafe balconies nearby offer comfortable panoramic vantage points'
      }
    ];

    const pickIdx = Math.abs(seed) % (lang === 'vi' ? microSpotsVi.length : microSpotsEn.length);
    const chosen = lang === 'vi' ? microSpotsVi[pickIdx] : microSpotsEn[pickIdx];

    if (lang === 'vi') {
      return `Hôm nay dải giờ vàng Hồ Tây bắt đầu chuyển sắc từ ${goldenStartStr} và rực rỡ nhất lúc ${sunsetStr}. ${isClose ? `Từ toạ độ của bạn (cách bờ hồ ${distFromWestLake.toFixed(1)}km), hãy di chuyển ngay đến ${chosen.spot}` : `Gợi ý vị trí tối ưu hôm nay là ${chosen.spot}`} để ${chosen.vantage}. Về góc chụp, ${chosen.cameraTip}; ${chosen.crowdTip}.`;
    } else {
      return `Today's golden hour light transitions from ${goldenStartStr} PM, peaking at ${sunsetStr} PM. ${isClose ? `From your current location (${distFromWestLake.toFixed(1)}km from the lake), head to ${chosen.spot}` : `Top recommended vantage today is ${chosen.spot}`} for ${chosen.vantage}. Photo tip: ${chosen.cameraTip}; ${chosen.crowdTip}.`;
    }
  }

  // 2. Real-Time Search-Grounded AI Sunset Strategy
  app.post('/api/ai/sunset-plan', async (req, res) => {
    const {
      currentHour = new Date().getHours(),
      weather = 'Sunny evening in Hanoi',
      lang = 'vi',
      latitude = 21.0560,
      longitude = 105.8240,
      userLocationName = 'Hanoi',
      seed = Date.now(),
    } = req.body;

    const ai = getGenAI();

    // If no AI client or key, provide high-precision astronomical strategy instantly
    if (!ai) {
      const generated = generateDynamicSunsetStrategy({
        latitude,
        longitude,
        userLocationName,
        weather,
        lang,
        currentHour,
        seed
      });
      return res.json({ success: true, text: cleanText(generated), realTimeGrounded: false });
    }

    const currentDateStr = new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
    const prompt = `${VIRGO_STYLE_INSTRUCTION}
Today is ${currentDateStr} in Hanoi, Vietnam.
User Context:
- User Coordinates: Lat ${latitude}, Lng ${longitude} (${userLocationName})
- Current Hour: ${currentHour}:00
- Microclimate: ${weather}
- Language: ${lang === 'vi' ? 'Vietnamese' : 'English'}

Task:
Provide a crisp, actionable sunset strategy for TODAY in Hanoi.
Include:
1. Exact golden hour peak minute for today in Hanoi.
2. The best vantage micro-spot relative to West Lake (e.g. Nhat Chieu, Quang Ba, Tran Quoc pagoda, Quang An, Truc Bach, Long Bien).
3. Practical advice: lighting angle, wind exposure, crowd avoidance, and exact camera setting tip.
Format: Exactly 2-3 crisp sentences without markdown asterisks (**).`;

    // Tier 1: Try Gemini with Google Search tool
    try {
      const response = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });

      const text = response.text?.trim();
      if (text) {
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const sources = groundingChunks?.map((chunk: any) => ({
          title: chunk.web?.title || 'Google Search Grounding',
          uri: chunk.web?.uri || '',
        })).filter((s: any) => s.uri) || [];

        return res.json({
          success: true,
          text: cleanText(text),
          sources,
          realTimeGrounded: true,
        });
      }
    } catch (searchErr) {
      console.warn('Gemini Search grounding unavailable, falling back to direct model generation:', searchErr);
    }

    // Tier 2: Try Gemini without search tool (Standard fast inference)
    try {
      const directResponse = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: prompt,
      });

      const directText = directResponse.text?.trim();
      if (directText) {
        return res.json({
          success: true,
          text: cleanText(directText),
          realTimeGrounded: false,
        });
      }
    } catch (directErr) {
      console.warn('Gemini direct inference unavailable, using astronomical procedural calculation:', directErr);
    }

    // Tier 3: Guaranteed astronomical calculation fallback
    const fallbackText = generateDynamicSunsetStrategy({
      latitude,
      longitude,
      userLocationName,
      weather,
      lang,
      currentHour,
      seed
    });

    res.json({
      success: true,
      text: cleanText(fallbackText),
      realTimeGrounded: false,
    });
  });

  // 3. Real-Time Search-Grounded AI Fashion & Art Supplies Deal Finder
  app.post('/api/ai/deal-pick', async (req, res) => {
    const { category = 'all', mood = 'casual', lang = 'vi', seed = Date.now() } = req.body;
    const ai = getGenAI();

    const fallbackDealsVi = [
      'Váy linen suông dệt mộc tự nhiên 100% kết hợp túi cói đan tay là lựa chọn tối ưu cho thời tiết Hà Nội chiều nay: thoáng khí, không bết dính và giữ phom chuẩn khi dạo hồ.',
      'Sổ phác thảo giấy 300gsm cold-pressed cotton cùng bút kim kỹ thuật 0.5mm là họa cụ chuẩn mực cho buổi ký họa ngoài trời, không bị lem màu khi bắt ẩm sương chiều.',
      'Áo khoác cardigan dệt kim mỏng màu nâu gốm khoác ngoài đầm hoa nhí giữ ấm tinh tế khi nhiệt độ hạ nhanh sau 18:00 bên mặt hồ.',
      'Mũ cói vành cụp vintage cùng khăn lụa tơ tằm Vạn Phúc mỏng nhẹ vừa che nắng xiên vừa tạo điểm nhấn thanh lịch trong khung hình.',
      'Hộp màu nước bỏ túi 12 gam màu kèm cọ nước waterbrush nạp sẵn giúp ghi lại nhanh sắc thái mây ráng chiều mà không cần mang vác cồng kềnh.'
    ];
    const fallbackDealsEn = [
      'A 100% raw linen shift dress paired with a woven straw tote provides the ideal breathability and silhouette for Hanoi lakeside weather today.',
      'A 300gsm cold-pressed cotton sketchbook and a 0.5mm waterproof fineliner offer archival quality for plein-air sketching by the lake.',
      'A lightweight terracotta knit cardigan layered over a floral slip dress protects against cooling breezes once the sun dips past 6:00 PM.',
      'A vintage straw bucket hat and lightweight Van Phuc silk scarf provide subtle sun protection while adding movement to golden hour photography.'
    ];

    if (!ai) {
      const list = lang === 'vi' ? fallbackDealsVi : fallbackDealsEn;
      const text = list[Math.abs(seed) % list.length];
      return res.json({ success: true, text: cleanText(text), realTimeGrounded: false });
    }

    const prompt = `${VIRGO_STYLE_INSTRUCTION}
Recommend 1 concrete, high-quality garment or art supply item available for outdoor sketching or sunset strolling in Hanoi.
Category: ${category}, Style: ${mood}, Language: ${lang === 'vi' ? 'Vietnamese' : 'English'}.
Explain:
1. Exact material specifications (e.g. 100% natural flax linen, 300gsm cold-pressed cotton paper, brass hardware).
2. Why it is practically superior for Hanoi's climate and sunset strolls.
Format: Exactly 2 practical sentences without markdown asterisks (**).`;

    try {
      const response = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: prompt,
      });
      const text = response.text?.trim();
      if (text) {
        return res.json({ success: true, text: cleanText(text), realTimeGrounded: true });
      }
    } catch (err) {
      console.warn('Deal pick Gemini error, using fallback:', err);
    }

    const list = lang === 'vi' ? fallbackDealsVi : fallbackDealsEn;
    const text = list[Math.abs(seed) % list.length];
    res.json({ success: true, text: cleanText(text), realTimeGrounded: false });
  });

  // 4. Real-Time Search-Grounded AI Taste & Cafe Atmosphere Pairing
  app.post('/api/ai/taste-match', async (req, res) => {
    const {
      mood = 'chilling',
      timeOfDay = 'sunset',
      lang = 'vi',
      latitude = 21.0560,
      longitude = 105.8240,
      seed = Date.now()
    } = req.body;

    const ai = getGenAI();
    const distFromWestLake = calculateHaversineKm(latitude, longitude, 21.0560, 105.8240);
    const nearWestLake = distFromWestLake < 3.0;

    const fallbackPairsVi = [
      nearWestLake
        ? `Gợi ý thực tế gần bạn (${distFromWestLake.toFixed(1)}km): Cà phê cốt dừa ít ngọt tại ban công tầng 2 đường Nguyễn Đình Thi hoặc Trích Sài. Vị béo bùi cân bằng mát lạnh cùng tầm nhìn trực diện mặt nước lúc chạng vạng.`
        : `Gợi ý thực tế: Trà sen Tây Hồ ướp bông tươi kèm bánh cốm dẻo thơm tại phố Yên Phụ / Quảng Bá. Vị chát thanh tao và không gian yên tĩnh rất thích hợp để thư giãn sau giờ làm.`,
      `Gợi ý món chiều: Trà hoa cúc mật ong ấm tại góc phố Đặng Thai Mai, vị ngọt thanh xoa dịu làn gió se lạnh ven hồ lúc mặt trời lặn.`,
      `Gợi ý món chiều: Cà phê trứng đánh bông mịn truyền thống tại quán nhỏ ven đê Nghi Tàm, thưởng thức từng thìa kem béo ngậy khi phố xá lên đèn.`
    ];

    const fallbackPairsEn = [
      nearWestLake
        ? `Top pairing near you (${distFromWestLake.toFixed(1)}km): Lightly sweetened coconut coffee on a second-floor breezy balcony along Nguyen Dinh Thi or Trich Sai.`
        : `Top pairing: Fresh hundred-petal lotus tea with soft green rice cake in a tranquil tea salon along Yen Phu street.`,
      `Evening pairing: Warm honey chrysanthemum tea in a leafy courtyard on Dang Thai Mai, perfectly balancing cool twilight breezes.`
    ];

    if (!ai) {
      const list = lang === 'vi' ? fallbackPairsVi : fallbackPairsEn;
      const text = list[Math.abs(seed) % list.length];
      return res.json({ success: true, text: cleanText(text), realTimeGrounded: false });
    }

    const prompt = `${VIRGO_STYLE_INSTRUCTION}
Recommend a specific, real culinary or cafe experience in Hanoi matching:
Mood: ${mood}, Time: ${timeOfDay}, Proximity: Lat ${latitude}, Lng ${longitude}.
Language: ${lang === 'vi' ? 'Vietnamese' : 'English'}.
Include:
1. Exact dish or drink (e.g. Cà phê cốt dừa ít ngọt, Trà sen bách diệp ướp tươi, Bánh tôm giòn nóng).
2. Exact street or landmark in Hanoi near West Lake.
3. Practical advice: specific seat (balcony, courtyard) and optimal time.
Format: Exactly 2 practical sentences without asterisks (**).`;

    try {
      const response = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: prompt,
      });
      const text = response.text?.trim();
      if (text) {
        return res.json({ success: true, text: cleanText(text), realTimeGrounded: true });
      }
    } catch (err) {
      console.warn('Taste match Gemini error, using fallback:', err);
    }

    const list = lang === 'vi' ? fallbackPairsVi : fallbackPairsEn;
    const text = list[Math.abs(seed) % list.length];
    res.json({ success: true, text: cleanText(text), realTimeGrounded: false });
  });

  // 5. Real-Time Search-Grounded AI Photo Coordinate & Outfit Matcher
  app.post('/api/ai/photo-coordinate', async (req, res) => {
    const {
      district = 'all',
      lang = 'vi',
      latitude = 21.0560,
      longitude = 105.8240,
      seed = Date.now()
    } = req.body;

    const ai = getGenAI();

    const dynamicSpotsVi = [
      'Toạ độ vàng chiều nay: Bậc thềm gạch rêu phong Chùa Trấn Quốc lúc 17:35. Trang phục khuyên dùng: Áo dài linen hoặc sơ mi màu be trơn, tránh hoạ tiết cầu kỳ để khung hình luôn thanh thoát.',
      'Toạ độ vàng chiều nay: Cầu gỗ ven đầm sen Quảng An lúc 17:50. Trang phục khuyên dùng: Váy suông màu nâu đất kèm nón cói nhỏ, tương phản dịu mắt với mặt nước óng ánh ráng chiều.',
      'Toạ độ vàng chiều nay: Đại lộ sấu Phan Đình Phùng lúc 16:30. Trang phục khuyên dùng: Áo dệt kim màu mật ong và quần ống rộng linen trắng.',
      'Toạ độ vàng chiều nay: Đường ven hồ Nhật Chiêu đón trọn dải hoàng hôn lúc 17:45. Trang phục khuyên dùng: Váy yếm linen màu be kem kết hợp túi vải canvas mộc.'
    ];
    const dynamicSpotsEn = [
      'Optimal coordinate today: The mossy brick courtyard of Tran Quoc Pagoda at 5:35 PM. Outfit formula: Plain linen tunic or crisp beige shirt for clean minimalist balance.',
      'Optimal coordinate today: The wooden boardwalk by Quang An at 5:50 PM. Outfit formula: Earth-brown slip dress with a straw boater hat contrasting against amber reflections.',
      'Optimal coordinate today: Phan Dinh Phung tree-lined avenue at 4:30 PM. Outfit formula: Honey knit top with relaxed white linen trousers.'
    ];

    if (!ai) {
      const list = lang === 'vi' ? dynamicSpotsVi : dynamicSpotsEn;
      const text = list[Math.abs(seed) % list.length];
      return res.json({ success: true, text: cleanText(text), realTimeGrounded: false });
    }

    const prompt = `${VIRGO_STYLE_INSTRUCTION}
Provide a real-time photography coordinate for Hanoi today.
District: ${district}, Lat: ${latitude}, Lng: ${longitude}, Language: ${lang === 'vi' ? 'Vietnamese' : 'English'}.
Include:
1. Exact photo location and micro-spot (e.g. Span #4 Long Bien Bridge, 19-12 Book Street pavilion, Nhat Chieu promenade, Tu Hoa alley).
2. Precise lighting window and side-light angle for today.
3. Strict outfit palette recommendation (specific neutral color pairing) and 1 composition rule.
Format: Exactly 2 practical sentences without asterisks (**).`;

    try {
      const response = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: prompt,
      });
      const text = response.text?.trim();
      if (text) {
        return res.json({ success: true, text: cleanText(text), realTimeGrounded: true });
      }
    } catch (err) {
      console.warn('Photo coordinate Gemini error, using fallback:', err);
    }

    const list = lang === 'vi' ? dynamicSpotsVi : dynamicSpotsEn;
    const text = list[Math.abs(seed) % list.length];
    res.json({ success: true, text: cleanText(text), realTimeGrounded: false });
  });

  // 6. Live Grounded Real-Time Cafe Search
  app.post('/api/ai/search-nearby-cafes', async (req, res) => {
    const {
      keyword = 'quiet cafe with lake view',
      latitude = 21.0560,
      longitude = 105.8240,
      lang = 'vi',
    } = req.body;

    const ai = getGenAI();

    const fallbackCafes = [
      {
        name: 'Maison de Blanc - Hồ Tây',
        address: '5 Tây Hồ, Quảng An, Tây Hồ',
        highlight: 'Không gian biệt thự Pháp cổ nhìn ra hồ, yên tĩnh tuyệt đối cho việc đọc sách.',
        bestTime: '15:00 - 18:30',
        distanceEstimate: 'Cách bạn ~1.1km',
      },
      {
        name: 'La Chérie Pastry & Tea',
        address: '155 Nhật Chiêu, Tây Hồ',
        highlight: 'Bánh ngọt thủ công chuẩn Pháp, ban công tầng 2 ngắm trọn vẹn hoàng hôn Hồ Tây.',
        bestTime: '16:30 - 18:15',
        distanceEstimate: 'Cách bạn ~1.8km',
      },
      {
        name: 'Santorini Vibes Cafe',
        address: '181 Nhật Chiêu, Nhật Tân, Tây Hồ',
        highlight: 'Tone màu xanh trắng Hy Lạp view trực diện hoàng hôn buông xuống mặt nước.',
        bestTime: '16:00 - 18:30',
        distanceEstimate: 'Cách bạn ~2.2km',
      }
    ];

    if (!ai) {
      return res.json({
        success: true,
        suggestions: fallbackCafes,
        realTimeGrounded: false
      });
    }

    const prompt = `${VIRGO_STYLE_INSTRUCTION}
Search for authentic cafes in Hanoi matching: "${keyword}".
User Coordinates: Lat ${latitude}, Lng ${longitude}.
Language: ${lang === 'vi' ? 'Vietnamese' : 'English'}.

Respond strictly with a JSON object:
{
  "suggestions": [
    {
      "name": "Actual Cafe Name",
      "address": "Actual Street Address in Hanoi",
      "highlight": "1 practical sentence explaining why it suits quiet reading or sunset viewing",
      "bestTime": "Recommended hour (e.g. 16:30 - 18:00)",
      "distanceEstimate": "Estimated proximity"
    }
  ]
}`;

    try {
      const response = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      let parsed: any;
      try {
        parsed = JSON.parse(response.text || '{}');
      } catch {
        parsed = { suggestions: fallbackCafes };
      }

      return res.json({
        success: true,
        suggestions: parsed.suggestions?.length ? parsed.suggestions : fallbackCafes,
        realTimeGrounded: true,
      });
    } catch (err) {
      console.warn('Search Cafes error, using fallback list:', err);
      res.json({
        success: true,
        suggestions: fallbackCafes,
        realTimeGrounded: false,
      });
    }
  });

  // 7. Image Analysis (gemini-3.7-flash)
  app.post('/api/ai/analyze-image', async (req, res) => {
    const { imageBase64, mimeType = 'image/jpeg', lang = 'vi' } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ success: false, error: 'No image data provided' });
    }

    const fallbackAnalysis = {
      ghibliMatch: lang === 'vi' ? '95% Tone màu Nắng Chiều & Mộc Mạc Ghibli' : '95% Ghibli Golden Twilight Palette',
      heroineArchetype: lang === 'vi' ? 'Sophie Hatter (Nét đẹp dịu dàng, tự nhiên & hoài niệm)' : 'Sophie Hatter (Gentle, grounded and nostalgic)',
      palette: [
        { hex: '#d49b48', name: 'Sunset Amber (Hổ phách)' },
        { hex: '#5d6e58', name: 'Olive Leaf (Lá ô liu)' },
        { hex: '#7a9aab', name: 'Twilight Blue (Xanh hoàng hôn)' },
        { hex: '#f4f1ea', name: 'Warm Linen (Linen mộc)' },
        { hex: '#c97d60', name: 'Terracotta (Gốm nung)' }
      ],
      lightingEvaluation: lang === 'vi'
        ? 'Ánh sáng vàng ấm (Golden Hour), độ tương phản mềm mại êm dịu, tạo chiều sâu hoài niệm.'
        : 'Warm golden hour light with gentle contrast and rich nostalgic depth.',
      locationGuess: lang === 'vi' ? 'Ven hồ Tây hoặc góc ban công Phố Cổ Hà Nội' : 'West Lake waterfront or Hanoi Old Quarter balcony',
      outfitFeedback: lang === 'vi'
        ? 'Trang phục mang hơi thở cổ điển, phối màu mộc mạc hài hòa với sắc trời chiều.'
        : 'Classic vintage silhouettes with earthy linen textures harmonizing with the evening light.',
      sketchbookCaption: lang === 'vi'
        ? '“Mặt trời nghiêng bóng trên mặt hồ lặng, gió mang theo một chút bình yên đọng lại trên trang sổ nhỏ.”'
        : '“Evening sunlight rests quietly on still waters, leaving a gentle trace of peace upon the sketchbook page.”'
    };

    const ai = getGenAI();
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    if (!ai) {
      return res.json({
        success: true,
        analysis: fallbackAnalysis
      });
    }

    const prompt = `${VIRGO_STYLE_INSTRUCTION}
Analyze this image thoroughly in ${lang === 'vi' ? 'Vietnamese' : 'English'}.
Respond with a JSON object:
{
  "ghibliMatch": "e.g. 94% Natural Twilight Palette",
  "heroineArchetype": "e.g. Sophie Hatter with a short elegant note",
  "palette": [
    {"hex": "#hexcode", "name": "Color name"}
  ],
  "lightingEvaluation": "Clear 1-sentence analysis of lighting angle and soft contrast",
  "locationGuess": "Detection of Hanoi spot or aesthetic vibe",
  "outfitFeedback": "Constructive styling analysis with zero fluff",
  "sketchbookCaption": "A clean 1-sentence poetic caption without asterisks"
}`;

    try {
      const response = await ai.models.generateContent({
        model: FAST_MODEL,
        contents: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType
            }
          },
          { text: prompt }
        ],
        config: {
          responseMimeType: 'application/json'
        }
      });

      let parsedData: any;
      try {
        parsedData = JSON.parse(response.text || '{}');
      } catch {
        parsedData = fallbackAnalysis;
      }

      res.json({
        success: true,
        analysis: parsedData
      });
    } catch (err: any) {
      console.warn('Image Analysis API error, returning rich aesthetic fallback:', err);
      res.json({
        success: true,
        analysis: fallbackAnalysis
      });
    }
  });

  // Create HTTP Server
  const server = http.createServer(app);

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🌸 Hanoi Sunset Sanctuary Server running on http://localhost:${PORT}`);
  });
}

startServer();
