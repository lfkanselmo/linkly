package com.linkly.application.service;

import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.CountDownLatch;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import com.linkly.domain.model.ShortUrl;
import com.linkly.domain.model.StatsPeriod;
import com.linkly.domain.port.ClickStatsRepository;
import com.linkly.domain.port.UrlRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StatsQueryServiceTest {

    private static final String SHORT_CODE = "aB3xQ";

    private final UrlRepository urlRepository = mock(UrlRepository.class);
    private final ClickStatsRepository clickStatsRepository = mock(ClickStatsRepository.class);
    private final StatsQueryService service = new StatsQueryService(urlRepository, clickStatsRepository);

    @AfterEach
    void clearInterruptFlag() {
        Thread.interrupted();
    }

    @Test
    void wrapsTheCauseWhenAParallelQueryFails() {
        givenAnExistingShortUrl();
        IllegalArgumentException failure = new IllegalArgumentException("consulta fallida");
        when(clickStatsRepository.topBrowsers(anyString(), anyInt())).thenThrow(failure);

        assertThatThrownBy(() -> service.stats(SHORT_CODE, Instant.EPOCH, Instant.now(), StatsPeriod.DAY))
                .isInstanceOf(IllegalStateException.class)
                .hasCause(failure);
    }

    @Test
    void keepsTheInterruptFlagWhenInterruptedWhileWaiting() {
        givenAnExistingShortUrl();
        CountDownLatch neverReleased = new CountDownLatch(1);
        when(clickStatsRepository.countByShortCode(SHORT_CODE)).thenAnswer(invocation -> {
            neverReleased.await();
            return 0L;
        });
        Thread.currentThread().interrupt();

        assertThatThrownBy(() -> service.stats(SHORT_CODE, Instant.EPOCH, Instant.now(), StatsPeriod.DAY))
                .isInstanceOf(IllegalStateException.class)
                .hasCauseInstanceOf(InterruptedException.class);
        assertThat(Thread.currentThread().isInterrupted()).isTrue();
    }

    private void givenAnExistingShortUrl() {
        when(urlRepository.findByShortCode(SHORT_CODE))
                .thenReturn(Optional.of(new ShortUrl(1, SHORT_CODE, "https://example.com", Instant.EPOCH, null)));
    }
}
