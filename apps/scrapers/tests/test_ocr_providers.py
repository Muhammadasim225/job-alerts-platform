"""Tests for Phase 4 Vision/OCR provider adapter, 410 retirement guard, and similarity merge."""

from PIL import Image

import config
from nts import vlm
from nts.ocr_providers import DeApiVisionProvider, LocalTesseractProvider, get_vision_provider
from nts.parser import merge_ocr_texts


def test_deapi_provider_success_and_disabled(monkeypatch):
    monkeypatch.setattr(config, "OCR_VLM_ENABLED", False)
    assert get_vision_provider() is None

    monkeypatch.setattr(config, "OCR_VLM_ENABLED", True)
    monkeypatch.setattr(config, "DEAPI_OCR_MODEL", "LightOnOcr_3_4B_Q8")
    DeApiVisionProvider._retired_models.clear()
    monkeypatch.setattr(vlm, "vlm_available", lambda: True)
    monkeypatch.setattr(vlm, "ocr_image", lambda _img: "<table><tr><th>Post</th></tr><tr><td>Clerk</td></tr></table>")

    prov = get_vision_provider("deapi")
    assert isinstance(prov, DeApiVisionProvider)
    res = prov.extract(Image.new("RGB", (100, 100)))
    assert res is not None
    assert res.provider == "deapi"
    assert "Clerk" in res.text
    assert len(res.tables) == 1


def test_deapi_410_retirement_disables_further_calls(monkeypatch):
    monkeypatch.setattr(config, "OCR_VLM_ENABLED", True)
    monkeypatch.setattr(config, "DEAPI_OCR_MODEL", "OldRetiredModel")
    DeApiVisionProvider._retired_models.clear()
    monkeypatch.setattr(vlm, "vlm_available", lambda: True)

    calls = {"n": 0}

    def _raise_410(_img):
        calls["n"] += 1
        raise vlm.ModelRetiredError("HTTP 410 retired")

    monkeypatch.setattr(vlm, "ocr_image", _raise_410)
    prov = DeApiVisionProvider()
    assert prov.extract(Image.new("RGB", (50, 50))) is None
    assert calls["n"] == 1
    assert not prov.is_available()
    assert prov.extract(Image.new("RGB", (50, 50))) is None
    assert calls["n"] == 1  # did not retry retired model


def test_deapi_quota_exhausted_returns_none(monkeypatch):
    monkeypatch.setattr(config, "OCR_VLM_ENABLED", True)
    monkeypatch.setattr(config, "DEAPI_OCR_MODEL", "LightOnOcr_3_4B_Q8")
    DeApiVisionProvider._retired_models.clear()
    monkeypatch.setattr(vlm, "vlm_available", lambda: True)
    monkeypatch.setattr(vlm, "ocr_image", lambda _img: (_ for _ in ()).throw(vlm.QuotaExhausted("spent")))

    prov = DeApiVisionProvider()
    assert prov.extract(Image.new("RGB", (50, 50))) is None


def test_local_tesseract_provider(monkeypatch):
    monkeypatch.setattr(config, "OCR_VLM_ENABLED", True)
    import nts.parser as parser_mod

    monkeypatch.setattr(parser_mod, "_tesseract", lambda: object())
    monkeypatch.setattr(parser_mod, "ocr_banner", lambda _img: "Last Date: 25 Dec 2026")
    prov = get_vision_provider("local_tesseract")
    assert isinstance(prov, LocalTesseractProvider)
    res = prov.extract(Image.new("RGB", (50, 50)))
    assert res is not None and "25 Dec 2026" in res.text


def test_merge_ocr_texts_skips_near_duplicates_and_keeps_missing_badges():
    primary = "Apply Before: 20 December 2026\nAssistant Director (BS-17)"
    secondary = "Apply Bef0re 20 December 2026\nNASTP Kharian\nAssistant Director BS-17"
    merged = merge_ocr_texts(primary, secondary)
    assert "NASTP Kharian" in merged
    assert "Apply Bef0re" not in merged
