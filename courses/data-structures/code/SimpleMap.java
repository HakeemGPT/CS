/** A map: it connects keys with values. Each key is there at most once.
    Keys and values must not be null. */
public interface SimpleMap<K, V> {

    /** Returns the value stored with key, or null if the key is not there. */
    V get(K key);

    /** Stores value with key. If the key is there already, its value is replaced.
        Returns the old value, or null if the key is new. */
    V put(K key, V value);

    /** Takes the key and its value out. Returns the value,
        or null if the key is not there; then nothing changes. */
    V remove(K key);

    /** Returns true if the key is there. */
    boolean containsKey(K key);

    /** Returns the number of keys. */
    int size();
}
