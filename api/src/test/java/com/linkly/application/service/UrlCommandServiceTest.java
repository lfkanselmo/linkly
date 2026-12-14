package com.linkly.application.service;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import org.junit.jupiter.api.Test;

import com.linkly.application.dto.ShortenRequest;
import com.linkly.application.dto.ShortenResponse;
import com.linkly.domain.model.ShortUrl;
import com.linkly.domain.port.ShortCodeGenerator;
import com.linkly.domain.port.UrlRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class UrlCommandServiceTest {

    private static final Instant NOW = Instant.parse("2020-06-01T12:00:00Z");

    private final UrlRepository urlRepository = mock(UrlRepository.class);
    private final ShortCodeGenerator shortCodeGenerator = mock(ShortCodeGenerator.class);
    private final UrlCommandService service = new UrlCommandService(
            urlRepository, shortCodeGenerator, Clock.fixed(NOW, ZoneOffset.UTC), "http://localhost:8080");

    @Test
    void stampsTheShortUrlWithTheCurrentInstant() {
        when(shortCodeGenerator.generate()).thenReturn("aB3xQ");
        when(urlRepository.save(any(ShortUrl.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ShortenResponse response = service.shorten(new ShortenRequest("https://example.com", null, null));

        assertThat(response.createdAt()).isEqualTo(NOW);
    }
}
