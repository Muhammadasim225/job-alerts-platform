"""Tests for SSRF official-domain allowlist."""

from ssrf_guard import is_official_url


def test_allows_official_domains():
    assert is_official_url("https://www.ppsc.gop.pk/Adds/Advt.pdf")
    assert is_official_url("https://www.fpsc.gov.pk/uploads/content/4A.pdf")
    assert is_official_url("https://spsc.gov.pk/advertisement/2026/adv-07-2026.pdf")
    assert is_official_url("https://www.bpsc.gob.pk/uploads/Jobs/1.pdf")
    assert is_official_url("https://www.kppsc.gov.pk/public/assets/adarchive/files/adv.pdf")
    assert is_official_url("https://punjabpolice.gov.pk/system/files/adv.pdf")
    assert is_official_url("https://portal.nts.org.pk/uploads/adv.pdf")


def test_blocks_private_and_unofficial_urls():
    assert not is_official_url("http://127.0.0.1:8000/secret")
    assert not is_official_url("http://169.254.169.254/latest/meta-data/")
    assert not is_official_url("http://192.168.1.1/admin")
    assert not is_official_url("file:///etc/passwd")
    assert not is_official_url("https://evil.example.com/ppsc.gop.pk.pdf")
