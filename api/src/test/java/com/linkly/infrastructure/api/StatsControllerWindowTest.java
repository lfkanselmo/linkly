package com.linkly.infrastructure.api;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

import org.junit.jupiter.api.Test;

import com.linkly.application.service.StatsQueryService;
import com.linkly.domain.model.StatsPeriod;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class StatsControllerWindowTest {

    private static final Instant NOW = Instant.parse("2020-06-01T12:00:00Z");

    private final StatsQueryService statsQueryService = mock(StatsQueryService.class);
    private final StatsController controller = new StatsController(statsQueryService, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void defaultsToTheLastThirtyDaysEndingNow() {
        controller.stats("aB3xQ", null, null, StatsPeriod.DAY);

        verify(statsQueryService).stats("aB3xQ", NOW.minus(30, ChronoUnit.DAYS), NOW, StatsPeriod.DAY);
    }
}
