from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import os
import requests
import json

router = APIRouter()

class AssistantRequest(BaseModel):
    message: str
    language: Optional[str] = "en"

# Language mapping for AI responses
LANGUAGE_MAP = {
    "en": "English",
    "hi": "Hindi (हिंदी)",
    "ur": "Urdu (اردو)",
    "te": "Telugu (తెలుగు)"
}

# Hindi translations for fallback responses
HINDI_RESPONSES = {
    "rice_planting": "चावल लगाने का सबसे अच्छा समय मानसून सीजन (जून-जुलाई) है। प्रति एकड़ 20-25 किलो बीज का उपयोग करें। पौधों के बीच 20 सेमी की दूरी बनाए रखें।",
    "rice_fertilizer": "प्रति एकड़ NPK 20:20:20 50 किलो, यूरिया 100 किलो और पोटाश 30 किलो लगाएं।",
    "rice_pest": "सामान्य कीट: तना छेदक, पत्ती मोड़क। नियंत्रण के लिए क्लोरपाइरीफोस का उपयोग करें। जैविक विकल्प के रूप में नीम का तेल लगाएं।",
    "rice_harvest": "चावल लगाने के 120-150 दिन बाद फसल तैयार होती है जब दाने सुनहरे पीले रंग के हो जाते हैं।",
    "wheat_planting": "गेहूं रबी सीजन (अक्टूबर-नवंबर) में लगाया जाता है। प्रति एकड़ 40-50 किलो बीज का उपयोग करें। 20 सेमी पंक्ति दूरी बनाए रखें।",
    "wheat_fertilizer": "प्रति एकड़ DAP 80 किलो, यूरिया 120 किलो और पोटाश 40 किलो लगाएं।",
    "wheat_pest": "सामान्य कीट: एफिड्स, जंग। एफिड्स के लिए मैलाथियान और जंग नियंत्रण के लिए टेबुकोनाज़ोल का उपयोग करें।",
    "wheat_harvest": "गेहूं लगाने के 120-140 दिन बाद फसल तैयार होती है जब दाने कठोर और सूखे हो जाते हैं।",
    "cotton_planting": "कपास खरीफ सीजन (मई-जून) में लगाई जाती है। प्रति एकड़ 2-3 किलो बीज का उपयोग करें। 90 सेमी पंक्ति दूरी बनाए रखें।",
    "cotton_fertilizer": "प्रति एकड़ NPK 19:19:19 100 किलो और यूरिया 150 किलो लगाएं।",
    "cotton_pest": "सामान्य कीट: बोलवर्म्स, व्हाइटफ्लाइज़। बोलवर्म्स के लिए एसिफेट और व्हाइटफ्लाइज़ के लिए इमिडाक्लोप्रिड का उपयोग करें।",
    "cotton_harvest": "कपास लगाने के 150-180 दिन बाद फसल तैयार होती है जब बोल खुल जाते हैं।",
    "soil_health": "मिट्टी के स्वास्थ्य में सुधार करने के लिए: 1) नियमित रूप से जैविक खाद जोड़ें, 2) फसल चक्र का अभ्यास करें, 3) कवर फसलों का उपयोग करें, 4) मिट्टी के pH और पोषक तत्वों का परीक्षण करें, 5) अधिक जुताई से बचें।",
    "crop_rotation": "फसल चक्र में एक ही खेत में लगातार मौसमों में अलग-अलग फसलें उगाना शामिल है। लाभ में शामिल हैं: कम कीट दबाव, बेहतर मिट्टी की उर्वरता, बेहतर पोषक तत्व प्रबंधन और कम बीमारी की घटना।",
    "irrigation": "सर्वोत्तम सिंचाई प्रथाएं: 1) सुबह या शाम को पानी दें, 2) दक्षता के लिए ड्रिप सिंचाई का उपयोग करें, 3) मिट्टी की नमी की निगरानी करें, 4) अधिक पानी देने से बचें, 5) नमी बनाए रखने के लिए मल्चिंग करें।",
    "organic": "जैविक खेती के तरीके: 1) खाद और गोबर का उपयोग करें, 2) फसल चक्र का अभ्यास करें, 3) नीम के तेल और अन्य प्राकृतिक कीटनाशकों का उपयोग करें, 4) लाभकारी कीटों को प्रोत्साहित करें, 5) वर्मीकम्पोस्ट जैसे जैविक उर्वरकों का उपयोग करें।",
    "default": "मैं खेती के सवालों में मदद करने के लिए यहां हूं। आप मुझसे पूछ सकते हैं: फसल लगाने के समय, उर्वरक, कीट नियंत्रण, कटाई, मिट्टी का स्वास्थ्य, सिंचाई और बहुत कुछ। कृपया अपने प्रश्न को और अधिक विशिष्ट बनाएं।"
}

# Urdu translations for fallback responses
URDU_RESPONSES = {
    "rice_planting": "چاول لگانے کا بہترین وقت مون سون سیزن (جون-جولائی) ہے۔ فی ایکڑ 20-25 کلو بیج استعمال کریں۔ پودوں کے درمیان 20 سینٹی میٹر فاصلہ برقرار رکھیں۔",
    "rice_fertilizer": "فی ایکڑ NPK 20:20:20 50 کلو، یوریا 100 کلو اور پوٹاش 30 کلو لگائیں۔",
    "rice_pest": "عام کیڑے: تنے کا بوریا، پتے کا فولڈر۔ کنٹرول کے لیے کلورپائریفوس استعمال کریں۔ نامیاتی متبادل کے طور پر نیم کا تیل لگائیں۔",
    "rice_harvest": "چاول لگانے کے 120-150 دن بعد فصل تیار ہوتی ہے جب دانے سنہری پیلے رنگ میں تبدیل ہو جاتے ہیں۔",
    "wheat_planting": "گندم ربی سیزن (اکتوبر-نومبر) میں لگائی جاتی ہے۔ فی ایکڑ 40-50 کلو بیج استعمال کریں۔ 20 سینٹی میٹر قطار کا فاصلہ برقرار رکھیں۔",
    "wheat_fertilizer": "فی ایکڑ DAP 80 کلو، یوریا 120 کلو اور پوٹاش 40 کلو لگائیں۔",
    "wheat_pest": "عام کیڑے: اپھیڈز، زنگ۔ اپھیڈز کے لیے مالاٹھیون اور زنگ کنٹرول کے لیے ٹیبکونازول استعمال کریں۔",
    "wheat_harvest": "گندم لگانے کے 120-140 دن بعد فصل تیار ہوتی ہے جب دانے سخت اور خشک ہو جاتے ہیں۔",
    "cotton_planting": "کپاس خریف سیزن (مئی-جون) میں لگائی جاتی ہے۔ فی ایکڑ 2-3 کلو بیج استعمال کریں۔ 90 سینٹی میٹر قطار کا فاصلہ برقرار رکھیں۔",
    "cotton_fertilizer": "فی ایکڑ NPK 19:19:19 100 کلو اور یوریا 150 کلو لگائیں۔",
    "cotton_pest": "عام کیڑے: بول ورمز، وائٹ فلائیز۔ بول ورمز کے لیے ایسیفیٹ اور وائٹ فلائیز کے لیے امیڈاکلوپرڈ استعمال کریں۔",
    "cotton_harvest": "کپاس لگانے کے 150-180 دن بعد فصل تیار ہوتی ہے جب بول کھل جاتے ہیں۔",
    "soil_health": "مٹی کی صحت کو بہتر بنانے کے لیے: 1) باقاعدگی سے نامیاتی کمپوسٹ شامل کریں، 2) فصل کی گردش کا مشق کریں، 3) کور فصلوں کا استعمال کریں، 4) مٹی کے pH اور غذائی اجزاء کا ٹیسٹ کریں، 5) زیادہ جوتائی سے بچیں۔",
    "crop_rotation": "فصل کی گردش میں ایک ہی کھیت میں لگاتار موسم میں مختلف فصلوں کو اگانا شامل ہے۔ فوائد میں شامل ہیں: کم کیڑے کا دباؤ، بہتر مٹی کی زرخیزی، بہتر غذائی اجزاء کا انتظام اور کم بیماری کی واقعات۔",
    "irrigation": "بہترین آبپاشی کے طریقے: 1) صبح یا شام کو پانی دیں، 2) کارکردگی کے لیے ڈرپ آبپاشی استعمال کریں، 3) مٹی کی نمی کی نگرانی کریں، 4) زیادہ پانی دینے سے بچیں، 5) نمی برقرار رکھنے کے لیے ملچنگ کریں۔",
    "organic": "نامیاتی کاشتکاری کے طریقے: 1) کمپوسٹ اور کھاد استعمال کریں، 2) فصل کی گردش کا مشق کریں، 3) نیم کا تیل اور دیگر قدرتی کیڑے مار ادویات استعمال کریں، 4) فائدہ مند کیڑوں کو فروغ دیں، 5) ورمی کمپوسٹ جیسے نامیاتی کھادیں استعمال کریں۔",
    "default": "میں کاشتکاری کے سوالات میں مدد کرنے کے لیے یہاں ہوں۔ آپ مجھ سے پوچھ سکتے ہیں: فصل لگانے کے اوقات، کھادیں، کیڑے کنٹرول، کٹائی، مٹی کی صحت، آبپاشی اور بہت کچھ۔ براہ کرم اپنے سوال کو مزید مخصوص بنائیں۔"
}

# Telugu translations for fallback responses
TELUGU_RESPONSES = {
    "rice_planting": "వరి నాటడానికి ఉత్తమ సమయం వర్షాకాలం (జూన్-జూలై). ఎకరానికి 20-25 కిలోల విత్తనాలు ఉపయోగించండి. మొక్కల మధ్య 20 సెం.మీ. దూరం నిర్వహించండి.",
    "rice_fertilizer": "ఎకరానికి NPK 20:20:20 50 కిలోలు, యూరియా 100 కిలోలు మరియు పొటాష్ 30 కిలోలు వర్తింపజేయండి.",
    "rice_pest": "సాధారణ కీటకాలు: కాండం బోరర్, ఆకు ఫోల్డర్. నియంత్రణ కోసం క్లోర్పైరిఫోస్ ఉపయోగించండి. సేంద్రీయ ప్రత్యామ్నాయంగా వేప నూనె వర్తింపజేయండి.",
    "rice_harvest": "వరి నాటిన 120-150 రోజుల తర్వాత పంట సిద్ధంగా ఉంటుంది, ధాన్యాలు బంగారు పసుపు రంగులోకి మారినప్పుడు.",
    "wheat_planting": "గోధుమ రబీ సీజన్ (అక్టోబర్-నవంబర్)లో నాటుతారు. ఎకరానికి 40-50 కిలోల విత్తనాలు ఉపయోగించండి. 20 సెం.మీ. వరుస దూరం నిర్వహించండి.",
    "wheat_fertilizer": "ఎకరానికి DAP 80 కిలోలు, యూరియా 120 కిలోలు మరియు పొటాష్ 40 కిలోలు వర్తింపజేయండి.",
    "wheat_pest": "సాధారణ కీటకాలు: ఆఫిడ్స్, తుప్పు. ఆఫిడ్స్ కోసం మాలాథియాన్ మరియు తుప్పు నియంత్రణ కోసం టెబుకోనాజోల్ ఉపయోగించండి.",
    "wheat_harvest": "గోధుమ నాటిన 120-140 రోజుల తర్వాత ధాన్యాలు గట్టిగా మరియు ఎండినప్పుడు పంట సిద్ధంగా ఉంటుంది.",
    "cotton_planting": "పత్తి ఖరీఫ్ సీజన్ (మే-జూన్)లో నాటుతారు. ఎకరానికి 2-3 కిలోల విత్తనాలు ఉపయోగించండి. 90 సెం.మీ. వరుస దూరం నిర్వహించండి.",
    "cotton_fertilizer": "ఎకరానికి NPK 19:19:19 100 కిలోలు మరియు యూరియా 150 కిలోలు వర్తింపజేయండి.",
    "cotton_pest": "సాధారణ కీటకాలు: బోల్వార్మ్స్, వైట్ఫ్లైస్. బోల్వార్మ్స్ కోసం అసెఫేట్ మరియు వైట్ఫ్లైస్ కోసం ఇమిడాక్లోప్రిడ్ ఉపయోగించండి.",
    "cotton_harvest": "పత్తి నాటిన 150-180 రోజుల తర్వాత బోల్స్ తెరిచినప్పుడు పంట సిద్ధంగా ఉంటుంది.",
    "soil_health": "భూమి ఆరోగ్యాన్ని మెరుగుపరచడానికి: 1) క్రమం తప్పకుండా సేంద్రీయ కంపోస్ట్ జోడించండి, 2) పంట భ్రమణం అభ్యాసం చేయండి, 3) కవర్ పంటలను ఉపయోగించండి, 4) భూమి pH మరియు పోషకాలను పరీక్షించండి, 5) అధిక దున్నడం నివారించండి.",
    "crop_rotation": "పంట భ్రమణం అంటే వరుస సీజన్లలో అదే పొలంలో వివిధ పంటలను పెంచడం. ప్రయోజనాలు: తగ్గిన కీటక ఒత్తిడి, మెరుగైన భూమి సంతానోత్పత్తి, మెరుగైన పోషక నిర్వహణ మరియు తగ్గిన వ్యాధి సంఘటన.",
    "irrigation": "ఉత్తమ నీటిపారుదల పద్ధతులు: 1) ఉదయం లేదా సాయంత్రం నీరు వర్తింపజేయండి, 2) సామర్థ్యం కోసం డ్రిప్ నీటిపారుదల ఉపయోగించండి, 3) భూమి తేమను పర్యవేక్షించండి, 4) అధిక నీటిపారుదల నివారించండి, 5) తేమను నిలుపుకోవడానికి మల్చింగ్ చేయండి.",
    "organic": "సేంద్రీయ వ్యవసాయ పద్ధతులు: 1) కంపోస్ట్ మరియు ఎరువు ఉపయోగించండి, 2) పంట భ్రమణం అభ్యాసం చేయండి, 3) వేప నూనె మరియు ఇతర సహజ కీటకనాశకాలను ఉపయోగించండి, 4) ప్రయోజనకరమైన కీటకాలను ప్రోత్సహించండి, 5) వెర్మికంపోస్ట్ వంటి సేంద్రీయ ఎరువులను ఉపయోగించండి.",
    "default": "నేను వ్యవసాయ ప్రశ్నలకు సహాయం చేయడానికి ఇక్కడ ఉన్నాను. మీరు నాతో అడగవచ్చు: పంట నాటడం సమయాలు, ఎరువులు, కీటక నియంత్రణ, పండించడం, భూమి ఆరోగ్యం, నీటిపారుదల మరియు మరిన్ని. దయచేసి మీ ప్రశ్నను మరింత నిర్దిష్టంగా చేయండి."
}

def get_openai_response(message: str, language: str) -> Optional[str]:
    """Get response from OpenAI API"""
    try:
        from openai import OpenAI
        
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            return None
        
        client = OpenAI(api_key=api_key)
        
        # System prompt for farming assistant
        system_prompt = """You are an expert agricultural assistant helping farmers with their farming questions. 
        Provide accurate, practical, and helpful advice about:
        - Crop planting times and seasons
        - Fertilizers and soil nutrients
        - Pest and disease control
        - Irrigation and water management
        - Harvesting techniques
        - Soil health improvement
        - Organic farming methods
        - Crop rotation
        - Weather and climate considerations
        - Agricultural best practices
        
        Always provide clear, actionable advice. If asked in a specific language, respond in that language."""
        
        response_language = LANGUAGE_MAP.get(language, "English")
        
        # Stronger language instruction for non-English languages
        if language == "te":
            user_prompt = f"IMPORTANT: You MUST respond ONLY in Telugu (తెలుగు) language using Telugu script. Do not use English. Question: {message}"
        elif language == "hi":
            user_prompt = f"IMPORTANT: You MUST respond ONLY in Hindi (हिंदी) language using Devanagari script. Do not use English. Question: {message}"
        elif language == "ur":
            user_prompt = f"IMPORTANT: You MUST respond ONLY in Urdu (اردو) language using Urdu script. Do not use English. Question: {message}"
        else:
            user_prompt = f"Please respond in {response_language}. Question: {message}"
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.7,
            max_tokens=500
        )
        
        return response.choices[0].message.content
    except Exception as e:
        print(f"OpenAI API error: {e}")
        return None

def get_gemini_response(message: str, language: str) -> Optional[str]:
    """Get response from Google Gemini API (free tier)"""
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            return None
        
        response_language = LANGUAGE_MAP.get(language, "English")
        
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={api_key}"
        
        # Stronger language instruction for non-English languages
        if language == "te":
            language_instruction = "IMPORTANT: You MUST respond ONLY in Telugu (తెలుగు) language using Telugu script. Do not use English or any other language."
        elif language == "hi":
            language_instruction = "IMPORTANT: You MUST respond ONLY in Hindi (हिंदी) language using Devanagari script. Do not use English or any other language."
        elif language == "ur":
            language_instruction = "IMPORTANT: You MUST respond ONLY in Urdu (اردو) language using Urdu script. Do not use English or any other language."
        else:
            language_instruction = f"Please respond in {response_language}."
        
        prompt = f"""You are an expert agricultural assistant helping farmers with their farming questions. 
        {language_instruction}
        
        Provide accurate, practical, and helpful advice about:
        - Crop planting times and seasons
        - Fertilizers and soil nutrients
        - Pest and disease control
        - Irrigation and water management
        - Harvesting techniques
        - Soil health improvement
        - Organic farming methods
        - Crop rotation
        - Weather and climate considerations
        - Agricultural best practices
        
        Always provide clear, actionable advice.
        
        Question: {message}"""
        
        payload = {
            "contents": [{
                "parts": [{
                    "text": prompt
                }]
            }]
        }
        
        headers = {
            "Content-Type": "application/json"
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "candidates" in data and len(data["candidates"]) > 0:
                return data["candidates"][0]["content"]["parts"][0]["text"]
        
        return None
    except Exception as e:
        print(f"Gemini API error: {e}")
        return None

# Knowledge base for farming assistant (fallback)
FARMING_KNOWLEDGE = {
    "rice": {
        "planting": "Rice is best planted during monsoon season (June-July). Use 20-25kg seeds per acre. Maintain 20cm spacing between plants.",
        "fertilizer": "Apply NPK 20:20:20 at 50kg per acre, Urea 100kg per acre, and Potash 30kg per acre.",
        "pest": "Common pests: stem borer, leaf folder. Use Chlorpyriphos for control. Apply neem oil as organic alternative.",
        "harvest": "Rice is ready for harvest 120-150 days after planting when grains turn golden yellow."
    },
    "wheat": {
        "planting": "Wheat is planted in Rabi season (October-November). Use 40-50kg seeds per acre. Maintain 20cm row spacing.",
        "fertilizer": "Apply DAP 80kg per acre, Urea 120kg per acre, and Potash 40kg per acre.",
        "pest": "Common pests: aphids, rust. Use Malathion for aphids and Tebuconazole for rust control.",
        "harvest": "Wheat is ready for harvest 120-140 days after planting when grains are hard and dry."
    },
    "cotton": {
        "planting": "Cotton is planted in Kharif season (May-June). Use 2-3kg seeds per acre. Maintain 90cm row spacing.",
        "fertilizer": "Apply NPK 19:19:19 at 100kg per acre and Urea 150kg per acre.",
        "pest": "Common pests: bollworms, whiteflies. Use Acephate for bollworms and Imidacloprid for whiteflies.",
        "harvest": "Cotton is ready for harvest 150-180 days after planting when bolls open."
    }
}

def is_telugu_text(text: str) -> bool:
    """Check if text contains Telugu characters"""
    telugu_range = range(0x0C00, 0x0C7F + 1)
    return any(ord(char) in telugu_range for char in text)

def is_hindi_text(text: str) -> bool:
    """Check if text contains Hindi/Devanagari characters"""
    devanagari_range = range(0x0900, 0x097F + 1)
    return any(ord(char) in devanagari_range for char in text)

def is_urdu_text(text: str) -> bool:
    """Check if text contains Urdu/Arabic characters"""
    arabic_range = range(0x0600, 0x06FF + 1)
    return any(ord(char) in arabic_range for char in text)

def generate_fallback_response(message: str, language: str) -> str:
    """Generate response based on user message (fallback rule-based system)"""
    message_lower = message.lower()
    
    # Detect language of the question
    is_telugu = language == "te" or is_telugu_text(message)
    is_hindi = language == "hi" or is_hindi_text(message)
    is_urdu = language == "ur" or is_urdu_text(message)
    
    # Determine which response dictionary to use
    if is_telugu:
        responses = TELUGU_RESPONSES
    elif is_hindi:
        responses = HINDI_RESPONSES
    elif is_urdu:
        responses = URDU_RESPONSES
    else:
        responses = None  # Use English from FARMING_KNOWLEDGE
    
    # Crop-specific queries
    crop_keywords = {
        "rice": ["వరి", "चावल", "چاول", "rice", "paddy"],
        "wheat": ["గోధుమ", "गेहूं", "گندم", "wheat"],
        "cotton": ["పత్తి", "कपास", "کپاس", "cotton"]
    }
    
    for crop, keywords in crop_keywords.items():
        if any(keyword in message_lower for keyword in keywords):
            # Planting keywords in multiple languages
            planting_keywords = ["plant", "when", "time", "నాటడం", "సమయం", "ఎప్పుడు", "लगाना", "समय", "कब", "لگانا", "وقت", "کب"]
            # Fertilizer keywords
            fertilizer_keywords = ["fertilizer", "fertiliser", "ఎరువు", "ఎరువులు", "खाद", "کھاد"]
            # Pest keywords
            pest_keywords = ["pest", "disease", "insect", "కీటక", "వ్యాధి", "कीट", "रोग", "کیڑا", "بیماری"]
            # Harvest keywords
            harvest_keywords = ["harvest", "ready", "పండించడం", "సిద్ధం", "कटाई", "तैयार", "کٹائی", "تیار"]
            
            if any(word in message_lower for word in planting_keywords):
                if responses:
                    return responses.get(f"{crop}_planting", FARMING_KNOWLEDGE[crop]["planting"])
                return FARMING_KNOWLEDGE[crop]["planting"]
            elif any(word in message_lower for word in fertilizer_keywords):
                if responses:
                    return responses.get(f"{crop}_fertilizer", FARMING_KNOWLEDGE[crop]["fertilizer"])
                return FARMING_KNOWLEDGE[crop]["fertilizer"]
            elif any(word in message_lower for word in pest_keywords):
                if responses:
                    return responses.get(f"{crop}_pest", FARMING_KNOWLEDGE[crop]["pest"])
                return FARMING_KNOWLEDGE[crop]["pest"]
            elif any(word in message_lower for word in harvest_keywords):
                if responses:
                    return responses.get(f"{crop}_harvest", FARMING_KNOWLEDGE[crop]["harvest"])
                return FARMING_KNOWLEDGE[crop]["harvest"]
    
    # General queries - soil health
    soil_health_keywords = ["soil", "health", "భూమి", "ఆరోగ్యం", "मिट्टी", "स्वास्थ्य", "مٹی", "صحت"]
    if any(word in message_lower for word in soil_health_keywords) and any(word in message_lower for word in ["health", "ఆరోగ్యం", "स्वास्थ्य", "صحت"]):
        if responses:
            return responses["soil_health"]
        return "To improve soil health: 1) Add organic compost regularly, 2) Practice crop rotation, 3) Use cover crops, 4) Test soil pH and nutrients, 5) Avoid over-tilling."
    
    # Crop rotation
    rotation_keywords = ["crop rotation", "పంట భ్రమణం", "फसल चक्र", "فصل کی گردش"]
    if any(keyword in message_lower for keyword in rotation_keywords):
        if responses:
            return responses["crop_rotation"]
        return "Crop rotation involves growing different crops in the same field in sequential seasons. Benefits include: reduced pest pressure, improved soil fertility, better nutrient management, and reduced disease incidence."
    
    # Irrigation
    irrigation_keywords = ["irrigation", "water", "నీటిపారుదల", "నీరు", "सिंचाई", "पानी", "آبپاشی", "پانی"]
    if any(keyword in message_lower for keyword in irrigation_keywords):
        if responses:
            return responses["irrigation"]
        return "Best irrigation practices: 1) Water in early morning or evening, 2) Use drip irrigation for efficiency, 3) Monitor soil moisture, 4) Avoid over-watering, 5) Mulch to retain moisture."
    
    # Organic farming
    organic_keywords = ["organic", "natural", "సేంద్రీయ", "जैविक", "प्राकृतिक", "نامیاتی", "قدرتی"]
    if any(keyword in message_lower for keyword in organic_keywords):
        if responses:
            return responses["organic"]
        return "Organic farming methods: 1) Use compost and manure, 2) Practice crop rotation, 3) Use neem oil and other natural pesticides, 4) Encourage beneficial insects, 5) Use organic fertilizers like vermicompost."
    
    # Default response
    if responses:
        return responses["default"]
    return "I'm here to help with farming questions. You can ask me about: crop planting times, fertilizers, pest control, harvesting, soil health, irrigation, and more. Please be more specific with your question."

def generate_response(message: str, language: str) -> str:
    """Generate response using AI APIs with fallback"""
    # Try OpenAI first
    response = get_openai_response(message, language)
    if response:
        return response
    
    # Try Gemini as fallback
    response = get_gemini_response(message, language)
    if response:
        return response
    
    # Fallback to rule-based system
    return generate_fallback_response(message, language)

@router.post("/assistant")
async def chat_with_assistant(request: AssistantRequest):
    try:
        response = generate_response(request.message, request.language)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))







