from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database import get_db
from app.models.revenue import Revenue, RevenueTrend, RevenueProportion
from app.models.file_upload import FileUpload, FileType
from app.schemas.revenue import RevenueResponse, RevenueTrendResponse, RevenueProportionResponse
from app.utils.auth import get_current_admin_user
from app.utils.file_handler import save_uploaded_file, get_file_size_mb
from app.services.excel_parser import ExcelParser
from app.models.user import User

router = APIRouter(prefix="/api/admin/revenue", tags=["admin-revenue"])


@router.post("/upload")
async def upload_revenue_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Upload revenue Excel file"""
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="File must be Excel format (.xlsx or .xls)")
    
    # Save file
    file_path = save_uploaded_file(file, "revenue")
    file_size = get_file_size_mb(file_path)
    
    # Record upload
    file_upload = FileUpload(
        original_filename=file.filename,
        stored_path=file_path,
        file_type=FileType.REVENUE,
        file_size=int(file_size * 1024 * 1024),
        uploaded_by=current_user.email
    )
    db.add(file_upload)
    
    try:
        # Parse Excel file
        parser = ExcelParser()
        data = parser.parse_revenue_file(f"uploads/{file_path}")
        
        # Update revenue
        if data.get("total_revenue"):
            revenue = db.query(Revenue).order_by(Revenue.last_updated.desc()).first()
            if revenue:
                revenue.total_amount = data["total_revenue"]
                revenue.percentage_change = data.get("percentage_change", 0.0)
            else:
                revenue = Revenue(
                    total_amount=data["total_revenue"],
                    percentage_change=data.get("percentage_change", 0.0)
                )
                db.add(revenue)
        
        # Update revenue trends
        if data.get("revenue_trends"):
            current_year = datetime.now().year
            # Clear existing trends for current year
            db.query(RevenueTrend).filter(RevenueTrend.year == current_year).delete()
            
            for trend in data["revenue_trends"]:
                revenue_trend = RevenueTrend(
                    month=trend["month"],
                    value=trend["value"],
                    highlight=trend.get("highlight", False),
                    year=current_year
                )
                db.add(revenue_trend)
        
        # Update revenue proportions
        if data.get("revenue_proportions"):
            for prop in data["revenue_proportions"]:
                proportion = db.query(RevenueProportion).filter(
                    RevenueProportion.category == prop["category"]
                ).first()
                
                if proportion:
                    proportion.percentage = prop["percentage"]
                    proportion.color = prop.get("color", "#981239")
                else:
                    proportion = RevenueProportion(
                        category=prop["category"],
                        percentage=prop["percentage"],
                        color=prop.get("color", "#981239")
                    )
                    db.add(proportion)
        
        file_upload.processed = 1
        db.commit()
        
        return {"message": "File processed successfully", "file_id": file_upload.id}
    
    except Exception as e:
        file_upload.error_message = str(e)
        db.commit()
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")


@router.post("/manual", response_model=RevenueResponse)
async def create_manual_revenue(
    total_amount: float,
    percentage_change: float,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Manually create revenue entry"""
    revenue = Revenue(
        total_amount=total_amount,
        percentage_change=percentage_change
    )
    db.add(revenue)
    db.commit()
    db.refresh(revenue)
    return revenue

