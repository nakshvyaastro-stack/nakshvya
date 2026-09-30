import { LLMMessage, LLMRequestOptions, LLMResponse } from './types';

export async function callOffline(
  messages: LLMMessage[],
  options: LLMRequestOptions = {}
): Promise<LLMResponse> {
  const startTime = Date.now();
  const userMsg = (messages[messages.length - 1]?.content || '').toLowerCase();

  let content = "";

  if (userMsg.includes("career") || userMsg.includes("naukri") || userMsg.includes("job") || userMsg.includes("business") || userMsg.includes("kam")) {
    content = "प्रणाम! आपकी जन्म पत्रिका के दशम भाव (कर्म क्षेत्र) और वर्तमान गोचर की स्थिति यह दर्शा रही है कि कार्यक्षेत्र में नई जिम्मेदारियां आने का समय है। धैर्य रखें और निर्णय जल्दबाजी में न लें। प्रतिदिन प्रातःकाल सूर्य देव को तांबे के लोटे से जल अर्घ्य दें, इससे मान-सम्मान व निर्णय क्षमता में स्पष्टता आएगी।";
  } else if (userMsg.includes("shadi") || userMsg.includes("marriage") || userMsg.includes("vivah") || userMsg.includes("pyar") || userMsg.includes("love") || userMsg.includes("relationship")) {
    content = "हरि ॐ! सप्तम भाव (विवाह व साझेदारी) के विश्लेषण के अनुसार वैवाहिक जीवन में समझदारी और मधुर वाणी का विशेष महत्व है। शुक्र देव की अनुकूलता के लिए शुक्रवार के दिन खीर या सफेद वस्तुओं का सेवन/दान करें और ॐ शुं शुक्राय नमः का 11 बार मानसिक जप करें। सामंजस्य स्वतः बढ़ेगा।";
  } else if (userMsg.includes("dasha") || userMsg.includes("shani") || userMsg.includes("rahu") || userMsg.includes("mangal") || userMsg.includes("dosha")) {
    content = "प्रणाम! ग्रहों की दशा और गोचर मनुष्य के कर्मों का फल निर्धारित करते हैं, परंतु कोई भी ग्रह केवल कष्ट देने नहीं आता बल्कि आत्मा को शुद्ध करने आता है। महामृत्युंजय मंत्र का नित्य जप और मंगलवार को हनुमान चालीसा का पाठ सभी प्रकार की प्रतिकूल ऊर्जा को शांत कर जीवन में सुरक्षा कवच प्रदान करता है।";
  } else if (userMsg.includes("paisa") || userMsg.includes("money") || userMsg.includes("dhan") || userMsg.includes("wealth") || userMsg.includes("karz")) {
    content = "जय श्री कृष्ण! आपकी कुंडली के द्वितीय (धन संचय) और एकादश (आय) भाव के अनुसार वर्तमान में स्थिर निवेश पर ध्यान देना श्रेयस्कर रहेगा। अनावश्यक जोखिम से बचें। गुरुवार को भगवान विष्णु व माता लक्ष्मी की आराधना करें तथा किसी जरूरतमंद को पीले फल या भोजन कराएं, धन प्रवाह में बरकत होगी।";
  } else {
    content = "प्रणाम! पराशरी वैदिक ज्योतिष सिद्धांतों के अनुसार आपके जीवन का वर्तमान कालखंड आत्म-मंथन और दृढ़ संकल्प का है। अपने लक्ष्य पर अडिग रहें, सकारात्मक संगति रखें और सुबह गायत्री मंत्र का 21 बार जप करें। ग्रहों का आशीर्वाद आपके परिश्रम को अवश्य फलीभूत करेगा।";
  }

  return {
    content,
    provider: 'offline',
    model: 'vedic-shastra-core',
    latencyMs: Date.now() - startTime,
    tokensUsed: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    fromCache: true,
  };
}
