from datetime import datetime

def format_time_ago(dt) -> str:
    """
    Tính khoảng thời gian tương đối theo tiếng Việt dựa trên thời gian đăng:
    'Vừa xong', '15 phút trước', '2 giờ trước', 'Hôm qua', '3 ngày trước',...
    """
    if not dt:
        return 'Vừa xong'
    
    if isinstance(dt, str):
        for fmt in (
            '%Y-%m-%d %H:%M:%S.%f',
            '%Y-%m-%d %H:%M:%S',
            '%Y-%m-%dT%H:%M:%S.%f',
            '%Y-%m-%dT%H:%M:%S',
            '%Y-%m-%d'
        ):
            try:
                dt = datetime.strptime(dt, fmt)
                break
            except ValueError:
                continue
        if isinstance(dt, str):
            return 'Vừa xong'

    now = datetime.now()
    diff = now - dt

    seconds = int(diff.total_seconds())
    if seconds < 60:
        return 'Vừa xong'
    
    minutes = seconds // 60
    if minutes < 60:
        return f'{minutes} phút trước'
    
    hours = minutes // 60
    if hours < 24:
        return f'{hours} giờ trước'
    
    days = hours // 24
    if days == 1:
        return 'Hôm qua'
    if days < 7:
        return f'{days} ngày trước'
    
    weeks = days // 7
    if weeks < 5:
        return f'{weeks} tuần trước'
    
    months = days // 30
    if months < 12:
        return f'{months} tháng trước'
    
    years = days // 365
    return f'{years} năm trước'
