package com.linkly.infrastructure.enrichment;

import org.springframework.stereotype.Component;

import com.linkly.domain.model.GeoLocation;
import com.linkly.domain.port.GeoLocator;

// País y ciudad quedan vacíos hasta integrar MaxMind GeoLite2, que exige una license key propia.
@Component
class NoOpGeoLocator implements GeoLocator {

    @Override
    public GeoLocation locate(String ipAddress) {
        return new GeoLocation(null, null);
    }
}
