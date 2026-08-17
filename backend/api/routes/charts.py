import numpy as np
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.dataset_service import DatasetService

router = APIRouter(prefix="/api/charts", tags=["Custom Charts"])

class ChartRequest(BaseModel):
    x_axis: str
    y_axis: str | None = None
    chart_type: str
    aggregation: str = "sum"  # 'sum', 'mean', 'count'

@router.post("/{dataset_id}")
def generate_custom_chart(dataset_id: str, request: ChartRequest):
    """Kullanıcının belirlediği X ve Y eksenlerine göre veriyi gruplar (aggregate) ve grafik JSON'u döner"""
    df = DatasetService.get_dataset(dataset_id)
    if df is None:
        raise HTTPException(status_code=404, detail="Veri seti bulunamadı.")
    
    x_col = request.x_axis
    y_col = request.y_axis
    agg_type = request.aggregation
    
    print(f"[DEBUG CHARTS] x_col: {repr(x_col)}, y_col_original: {repr(y_col)}, agg_type: {repr(agg_type)}")
    if not y_col and agg_type == 'count':
        y_col = x_col
        print(f"[DEBUG CHARTS] y_col defaulted to x_col: {repr(y_col)}")
        
    print(f"[DEBUG CHARTS] Final y_col: {repr(y_col)}")
    print(f"[DEBUG CHARTS] df.columns: {list(df.columns)}")
        
    if x_col not in df.columns or y_col not in df.columns:
        print(f"[DEBUG CHARTS] ERROR: x_col in df? {x_col in df.columns}. y_col in df? {y_col in df.columns}")
        raise HTTPException(status_code=400, detail="Belirtilen sütunlar veri setinde yok.")
    
    try:
        # Eğer y ekseni sayısal değilse hata ver (Sayma işlemi hariç)
        if agg_type != 'count' and not pd.api.types.is_numeric_dtype(df[y_col]):
            raise HTTPException(status_code=400, detail="Y ekseni için seçilen sütun sayısal (numeric) olmalıdır.")

        # X eksenindeki boş değerleri doldur
        # y_col is definitely a string here since it defaults to x_col if missing
        y_col_str = str(y_col)
        df_clean = df.dropna(subset=[x_col, y_col_str])
        
        # Eğer nokta (scatter) grafiğiyse gruplama (groupby) yapmadan ham veriden 1000 örnek döneriz
        if request.chart_type == 'scatter':
            sampled = df_clean.sample(min(1000, len(df_clean)))
            records = sampled[[x_col, y_col_str]].to_dict(orient="records")
            # NaN ları temizle
            safe_records = [{k: (v if pd.notna(v) else None) for k, v in r.items()} for r in records]
            return {"success": True, "data": safe_records}
            
        # Diğer grafikler (bar, line, pie) için Aggregation (Gruplama)
        if agg_type == 'sum':
            grouped = df_clean.groupby(x_col)[y_col_str].sum()
        elif agg_type == 'mean':
            grouped = df_clean.groupby(x_col)[y_col_str].mean()
        else: # count
            grouped = df_clean.groupby(x_col)[y_col_str].count()
            
        # Eğer çok fazla grup (örn: 1000 farklı isim) varsa, en büyük 20'yi al
        if len(grouped) > 20:
            grouped = grouped.nlargest(20)
            
        # Recharts için {name, value} veya {x_col, y_col} formatına çevirme
        # Sütun isimlerini zorunlu olarak name ve value yaparsak arayüzde kolay işlenir
        out_y_col = y_col_str
        if x_col == y_col_str:
            out_y_col = f"{y_col_str}_count"
            result_df = grouped.reset_index(name=out_y_col)
        else:
            result_df = grouped.reset_index()
        
        result_df.columns = [x_col, out_y_col]
        
        records = result_df.to_dict(orient="records")
        # JSON'da float NaN veya inf sorunlarına karşı, ve string tiplerde patlamaması için
        safe_records = []
        for r in records:
            safe_r = {}
            for k, v in r.items():
                if pd.isna(v) or isinstance(v, (int, float)) and not np.isfinite(v):
                    safe_r[k] = None
                else:
                    safe_r[k] = v
            safe_records.append(safe_r)
        
        return {
            "success": True,
            "data": safe_records
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Grafik verisi oluşturulurken hata: {e!s}")
