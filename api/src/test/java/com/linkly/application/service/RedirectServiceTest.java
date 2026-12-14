package com.linkly.application.service;

import java.net.URI;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.linkly.domain.exception.LinkExpiredException;
import com.linkly.domain.model.ClickEvent;
import com.linkly.domain.model.ShortUrl;
import com.linkly.domain.port.ClickPublisher;
import com.linkly.domain.port.UrlRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowable;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RedirectServiceTest {

    private static final String SHORT_CODE = "aB3xQ";
    private static final Instant NOW = Instant.parse("2020-06-01T12:00:00Z");

    private final UrlRepository urlRepository = mock(UrlRepository.class);
    private final ClickPublisher clickPublisher = mock(ClickPublisher.class);
    private final RedirectService service =
            new RedirectService(urlRepository, clickPublisher, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void redirectsALinkThatExpiresAfterTheCurrentInstant() {
        givenALinkExpiringAt(NOW.plusSeconds(60));

        URI target = service.resolve(SHORT_CODE, "203.0.113.1", "agent", null);

        assertThat(target).isEqualTo(URI.create("https://example.com"));
    }

    @Test
    void stillRedirectsAtTheExactExpirationInstant() {
        givenALinkExpiringAt(NOW);

        URI target = service.resolve(SHORT_CODE, "203.0.113.1", "agent", null);

        assertThat(target).isEqualTo(URI.create("https://example.com"));
    }

    @Test
    void rejectsALinkThatExpiredBeforeTheInjectedInstantEvenIfStillValidToday() {
        Instant farFuture = Instant.parse("2100-01-01T00:00:00Z");
        RedirectService serviceInTheFuture =
                new RedirectService(urlRepository, clickPublisher, Clock.fixed(farFuture, ZoneOffset.UTC));
        givenALinkExpiringAt(farFuture.minusSeconds(60));

        Throwable thrown = catchThrowable(() -> serviceInTheFuture.resolve(SHORT_CODE, "203.0.113.1", "agent", null));

        assertThat(thrown).isInstanceOf(LinkExpiredException.class);
    }

    @Test
    void stampsTheClickWithTheCurrentInstant() {
        givenALinkExpiringAt(null);

        service.resolve(SHORT_CODE, "203.0.113.1", "agent", null);

        ArgumentCaptor<ClickEvent> click = ArgumentCaptor.forClass(ClickEvent.class);
        verify(clickPublisher).publish(click.capture());
        assertThat(click.getValue().occurredAt()).isEqualTo(NOW);
    }

    private void givenALinkExpiringAt(Instant expiresAt) {
        when(urlRepository.findByShortCode(SHORT_CODE))
                .thenReturn(Optional.of(
                        new ShortUrl(1, SHORT_CODE, "https://example.com", NOW.minusSeconds(3600), expiresAt)));
    }
}
