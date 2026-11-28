"""
Format views count helper (src/utils/format_views.py)
Định dạng số lượt xem theo phong cách tiếng Việt gọn gàng:
Ví dụ: 12534 -> 12K5 view, 8400 -> 8K4 view, 12000 -> 12K view, 1500 -> 1K5 view, 950 -> 950 view, 1200000 -> 1M2 view
"""

def format_views(count):
    """
    Định dạng số lượt xem thành chuỗi rút gọn kèm chữ view (12K5 view, 8K4 view, 12K view, 1M2 view...)
    """
    if count is None:
        return '0 view'
    try:
        num = int(count)
    except (ValueError, TypeError):
        return f"{count} view"
    
    if num < 1000:
        formatted = str(num)
    elif num < 1_000_000:
        val = round(num / 1000, 1)
        int_part = int(val)
        dec_part = int(round((val - int_part) * 10))
        if dec_part == 0:
            formatted = f"{int_part}K"
        else:
            formatted = f"{int_part}K{dec_part}"
    else:
        val = round(num / 1_000_000, 1)
        int_part = int(val)
        dec_part = int(round((val - int_part) * 10))
        if dec_part == 0:
            formatted = f"{int_part}M"
        else:
            formatted = f"{int_part}M{dec_part}"
            
    return f"{formatted} view"
