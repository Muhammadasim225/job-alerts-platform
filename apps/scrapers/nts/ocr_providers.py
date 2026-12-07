"""Vision/OCR provider abstraction separating external VLM (deAPI) and local Tesseract."""

from __future__ import annotations

import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass, field

import config

log = logging.getLogger(__name__)


@dataclass
class VisionResult:
    text: str
    tables: list = field(default_factory=list)
    provider: str = ""


class DocumentVisionProvider(ABC):
    """Common interface for VLM and local OCR providers."""

    name: str

    @abstractmethod
    def is_available(self) -> bool:
        """Return True when this provider is configured and healthy."""

    @abstractmethod
    def extract(self, image) -> VisionResult | None:
        """Extract structured text/tables from a PIL image, or None if unavailable/skipped."""


class DeApiVisionProvider(DocumentVisionProvider):
    """deAPI VLM OCR provider with automatic in-process disable on HTTP 410 retirement."""

    name = "deapi"
    _retired_models: set[str] = set()

    def is_available(self) -> bool:
        from nts import vlm

        if not config.OCR_VLM_ENABLED:
            return False
        if config.DEAPI_OCR_MODEL in self._retired_models:
            return False
        return vlm.vlm_available()

    def extract(self, image) -> VisionResult | None:
        from nts import vlm
        from nts.tables import markup_to_text, tables_from_markup

        if not self.is_available():
            return None
        try:
            raw = vlm.ocr_image(image)
        except vlm.ModelRetiredError as exc:
            self._retired_models.add(config.DEAPI_OCR_MODEL)
            log.error("Disabling retired deAPI model %s: %s", config.DEAPI_OCR_MODEL, exc)
            return None
        except vlm.QuotaExhausted as exc:
            log.info("VLM skipped: %s", exc)
            return None
        except Exception as exc:
            log.warning("VLM OCR failed, falling back to local OCR: %s", exc)
            return None

        tables = tables_from_markup(raw)
        text = markup_to_text(raw).strip()
        if not text:
            return None
        return VisionResult(text=text, tables=tables, provider=self.name)


class LocalTesseractProvider(DocumentVisionProvider):
    """Free local Tesseract OCR fallback."""

    name = "local_tesseract"

    def is_available(self) -> bool:
        from nts.parser import OcrUnavailable, _tesseract

        try:
            _tesseract()
            return True
        except OcrUnavailable:
            return False

    def extract(self, image) -> VisionResult | None:
        from nts.parser import ocr_banner

        text = ocr_banner(image).strip()
        if not text:
            return None
        return VisionResult(text=text, tables=[], provider=self.name)


def get_vision_provider(name: str | None = None) -> DocumentVisionProvider | None:
    """Return the configured VLM provider if enabled and available, else None."""
    if not config.OCR_VLM_ENABLED:
        return None
    target = (name or config.OCR_VLM_PROVIDER or "deapi").strip().lower()
    if target == "deapi":
        prov = DeApiVisionProvider()
        return prov if prov.is_available() else None
    if target in ("local", "tesseract", "local_tesseract"):
        prov = LocalTesseractProvider()
        return prov if prov.is_available() else None
    log.warning("Unknown OCR_VLM_PROVIDER '%s'; falling back to local OCR", target)
    return None
