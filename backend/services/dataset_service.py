import json
import os
import uuid
from datetime import datetime

import pandas as pd

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "data", "uploads")
META_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "datasets_meta.json")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Bellekte tutulan aktif veri setleri sözlüğü
_datasets_store: dict[str, pd.DataFrame] = {}
_metadata_store: dict[str, dict] = {}

def _load_metadata():
    if os.path.exists(META_FILE):
        try:
            with open(META_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def _save_metadata():
    with open(META_FILE, 'w', encoding='utf-8') as f:
        json.dump(_metadata_store, f, indent=4, ensure_ascii=False)

_metadata_store = _load_metadata()


class DatasetService:
    @staticmethod
    def _safe_read_csv(file_path: str) -> pd.DataFrame:
        encodings = ['utf-8', 'windows-1254', 'iso-8859-9', 'cp1252', 'latin1']
        for enc in encodings:
            try:
                return pd.read_csv(file_path, encoding=enc)
            except UnicodeDecodeError:
                continue
            except Exception:
                raise
        return pd.read_csv(file_path, encoding='utf-8', encoding_errors='replace')

    @staticmethod
    def save_dataset(file_name: str, file_content: bytes) -> dict:
        """Yüklenen dosyayı kaydeder ve Pandas DataFrame'e dönüştürür"""
        dataset_id = str(uuid.uuid4())
        file_ext = os.path.splitext(file_name)[1].lower()
        file_path = os.path.join(UPLOAD_DIR, f"{dataset_id}{file_ext}")

        with open(file_path, "wb") as f:
            f.write(file_content)

        # Veri setini Pandas ile oku
        if file_ext == ".csv":
            df = DatasetService._safe_read_csv(file_path)
        elif file_ext in [".xlsx", ".xls"]:
            df = pd.read_excel(file_path)
        else:
            raise ValueError("Desteklenmeyen dosya biçimi. Sadece CSV ve Excel dosyaları yüklenebilir.")

        _datasets_store[dataset_id] = df
        
        meta = {
            "dataset_id": dataset_id,
            "filename": file_name,
            "file_path": file_path,
            "file_size": len(file_content),
            "row_count": len(df),
            "column_count": len(df.columns),
            "upload_date": datetime.now().isoformat(),
            "status": "ready"
        }
        _metadata_store[dataset_id] = meta
        _save_metadata()

        return meta

    @staticmethod
    def get_dataset(dataset_id: str) -> pd.DataFrame | None:
        """Belirtilen dataset_id'ye ait DataFrame'i döndürür"""
        if dataset_id in _datasets_store:
            return _datasets_store[dataset_id]
        
        # Diskten tekrar yükleme denemesi
        if dataset_id in _metadata_store:
            file_path = _metadata_store[dataset_id]["file_path"]
            file_ext = os.path.splitext(file_path)[1].lower()
            if file_ext == ".csv":
                df = DatasetService._safe_read_csv(file_path)
            else:
                df = pd.read_excel(file_path)
            _datasets_store[dataset_id] = df
            return df

        return None

    @staticmethod
    def get_metadata(dataset_id: str) -> dict | None:
        """Dataset meta verisini döndürür"""
        return _metadata_store.get(dataset_id)
        
    @staticmethod
    def list_datasets() -> list:
        """Kayıtlı tüm veri setlerini liste halinde döndürür"""
        # Sözlüğü listeye çevirip tarihe göre sıralayalım (en yeni en üstte)
        datasets = list(_metadata_store.values())
        datasets.sort(key=lambda x: x.get("upload_date", ""), reverse=True)
        return datasets

    @staticmethod
    def delete_dataset(dataset_id: str) -> bool:
        """Veri setini bellekten, meta dosyadan ve diskten siler"""
        if dataset_id not in _metadata_store:
            return False
            
        # Diskten dosyayı sil
        file_path = _metadata_store[dataset_id].get("file_path")
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception:
                pass
                
        # Bellekten sil
        _datasets_store.pop(dataset_id, None)
            
        # Meta'dan sil
        del _metadata_store[dataset_id]
        _save_metadata()
        
        return True
