import json
import os
from typing import Any

import requests

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")

class OllamaService:
    @staticmethod
    def check_availability() -> bool:
        """Lokal Ollama servisinin erişilebilirliğini kontrol eder"""
        try:
            res = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
            return res.status_code == 200
        except Exception:
            return False

    @staticmethod
    def generate_insights(analysis_summary: dict[str, Any], model_name: str = "qwen2.5:3b") -> dict[str, Any]:
        """Yapılandırılmış analiz özetini Ollama LLM'e göndererek içgörüler ve öneriler üretir"""
        if not OllamaService.check_availability():
            return {
                "available": False,
                "message": "Local AI service is unavailable. Start Ollama to enable AI-generated insights.",
                "insights": [],
                "recommendations": []
            }

        prompt = f"""
Sen uzman bir Veri Analisti ve İş Zekası danışmanısın.
Sana aşağıda Python tarafında hesaplanmış gerçek veri seti analiz özetini veriyorum.

VERİ ANALİZ ÖZETİ:
{json.dumps(analysis_summary, ensure_ascii=False, indent=2)}

GÖREVLERİN:
1. Analiz özetindeki GERÇEK verilere dayanarak en fazla 3 KISA ve net İÇGÖRÜ (Insights) yaz.
2. İş kararlarını iyileştirecek en fazla 2 kısa eyleme dönüştürülebilir ÖNERİ (Recommendations) yaz.

KURALLAR:
- Asla veri özetinde olmayan sayı veya veri uydurma.
- Yalnızca yukarıdaki analiz sonuçlarını yorumla.
- Her cümle kısa ve öz olmalı. Destan yazma.
- Yanıtı sadece geçerli JSON formatında şu anahtarlarla ver:
{{
  "insights": ["içgörü 1", "içgörü 2", "içgörü 3"],
  "recommendations": ["öneri 1", "öneri 2"]
}}
"""

        try:
            res = requests.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": model_name,
                    "prompt": prompt,
                    "stream": False,
                    "format": "json"
                },
                timeout=30
            )

            if res.status_code == 200:
                response_data = res.json()
                raw_text = response_data.get("response", "{}")
                parsed = json.loads(raw_text)

                return {
                    "available": True,
                    "message": "AI içgörüleri başarıyla üretildi.",
                    "insights": parsed.get("insights", []),
                    "recommendations": parsed.get("recommendations", [])
                }
            else:
                return {
                    "available": False,
                    "message": f"Ollama servisi hata döndürdü: {res.status_code}",
                    "insights": [],
                    "recommendations": []
                }

        except Exception as e:
            return {
                "available": False,
                "message": f"Local AI servisine erişilirken hata oluştu: {e!s}",
                "insights": [],
                "recommendations": []
            }

    @staticmethod
    def chat_with_data(
        analysis_summary: dict[str, Any], 
        history: list[dict[str, str]], 
        message: str, 
        model_name: str = "qwen2.5:3b"
    ) -> str:
        """Kullanıcının veri setine dayanarak sorularına yanıt üretir"""
        if not OllamaService.check_availability():
            return "Ollama servisine ulaşılamıyor. Lütfen AI servisinin çalıştığından emin olun."

        system_prompt = f"""
Sen kıdemli bir Veri Bilimcisi ve İş Zekası uzmanısın.
Kullanıcı seninle bir veri seti hakkında sohbet ediyor. 
Veri setinin EDA (Keşifçi Veri Analizi) özeti aşağıdadır:

VERİ ANALİZ ÖZETİ:
{json.dumps(analysis_summary, ensure_ascii=False, indent=2)}

KURALLAR:
1. Sadece Türkçe cevap ver.
2. SADECE sorulan soruya net ve doğrudan yanıt ver. Asla sorulmayan ekstra istatistikler, gereksiz arka plan bilgileri veya uzun açıklamalar ekleme.
3. Cevapların EN FAZLA 1-2 cümle olsun. 
4. Veri özetinde olmayan sayılar uydurma.
5. Kullanıcı sadece selam verirse tek cümleyle selamla.
DİKKAT: ASLA uzun paragraflar yazma. Sadece doğrudan cevabı ver ve sus.
"""
        messages = [{"role": "system", "content": system_prompt}]
        
        # Geçmiş mesajları ekle
        for msg in history:
            messages.append({
                "role": msg.get("role", "user"),
                "content": msg.get("content", "")
            })
            
        # Son kullanıcı mesajını ekle
        messages.append({"role": "user", "content": message})

        try:
            res = requests.post(
                f"{OLLAMA_BASE_URL}/api/chat",
                json={
                    "model": model_name,
                    "messages": messages,
                    "stream": False
                },
                timeout=45
            )

            if res.status_code == 200:
                response_data = res.json()
                return response_data.get("message", {}).get("content", "Yanıt oluşturulamadı.")
            else:
                return f"Ollama servisi hata döndürdü: {res.status_code}"

        except Exception as e:
            return f"Yapay zeka ile iletişim kurulurken hata oluştu: {e!s}"

