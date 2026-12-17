package com.perfan.api.music.musicbrainz;

import java.time.Duration;
import java.util.function.LongSupplier;

class RequestThrottle {

    interface Sleeper {
        void sleep(Duration wait) throws InterruptedException;
    }

    private final long intervalNanos;
    private final LongSupplier nanoTime;
    private final Sleeper sleeper;
    private long nextStart;

    RequestThrottle(Duration interval, LongSupplier nanoTime, Sleeper sleeper) {
        this.intervalNanos = interval.toNanos();
        this.nanoTime = nanoTime;
        this.sleeper = sleeper;
        this.nextStart = nanoTime.getAsLong();
    }

    synchronized void acquire() throws InterruptedException {
        long wait = nextStart - nanoTime.getAsLong();
        if (wait > 0) {
            sleeper.sleep(Duration.ofNanos(wait));
        }
        nextStart = nanoTime.getAsLong() + intervalNanos;
    }
}
