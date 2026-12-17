package com.perfan.api.music.musicbrainz;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.Test;

class RequestThrottleTest {

    final AtomicLong now = new AtomicLong(-5_000_000_000L);
    final List<Duration> waits = new ArrayList<>();
    final RequestThrottle throttle = new RequestThrottle(Duration.ofSeconds(1), () -> now.get(), wait -> {
        waits.add(wait);
        now.addAndGet(wait.toNanos());
    });

    @Test
    void 직전_호출_뒤_간격이_지나기_전이면_남은_시간만_기다린다() throws InterruptedException {
        throttle.acquire();
        now.addAndGet(Duration.ofMillis(300).toNanos());
        throttle.acquire();
        throttle.acquire();

        assertThat(waits).containsExactly(Duration.ofMillis(700), Duration.ofSeconds(1));
    }

    @Test
    void 간격이_지났으면_기다리지_않는다() throws InterruptedException {
        throttle.acquire();
        now.addAndGet(Duration.ofSeconds(2).toNanos());
        throttle.acquire();

        assertThat(waits).isEmpty();
    }
}
