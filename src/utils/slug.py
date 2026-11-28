import re

def slugify(text: str) -> str:
    """
    Chuyển đổi tiêu đề tiếng Việt thành URL slug chuẩn SEO:
    Ví dụ: 'Nhân viên phục vụ quán cà phê The Coffee House' -> 'nhan-vien-phuc-vu-quan-ca-phe-the-coffee-house'
    """
    if not text:
        return ''
    text = text.lower()
    text = re.sub(r'[àáạảãâầấậẩẫăằắặẳẵ]', 'a', text)
    text = re.sub(r'[èéẹẻẽêềếệểễ]', 'e', text)
    text = re.sub(r'[ìíịỉĩ]', 'i', text)
    text = re.sub(r'[òóọỏõôồốộổỗơờớợởỡ]', 'o', text)
    text = re.sub(r'[ùúụủũưừứựửữ]', 'u', text)
    text = re.sub(r'[ỳýỵỷỹ]', 'y', text)
    text = re.sub(r'[đ]', 'd', text)
    text = re.sub(r'[^a-z0-9\s-]', '', text)
    text = re.sub(r'[\s-]+', '-', text).strip('-')
    return text
