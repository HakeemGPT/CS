/** A hash table that keeps a chain, a short linked list, at each place. */
public class ChainedMap<K, V> implements SimpleMap<K, V> {

    /** One key with its value, and a link to the next entry of the same chain. */
    private static class Entry<K, V> {
        private final K key;
        private V value;
        private Entry<K, V> next;

        Entry(K key, V value, Entry<K, V> next) {
            this.key = key;
            this.value = value;
            this.next = next;
        }
    }

    private static final double MAX_LOAD = 0.75;

    private Entry<K, V>[] table = newTable(11); // table[i]: first entry of chain i, or null
    private int size = 0;                       // the number of entries in all chains

    @SuppressWarnings("unchecked")
    private static <K, V> Entry<K, V>[] newTable(int places) {
        return (Entry<K, V>[]) new Entry[places];
    }

    /** Returns the index of the chain in which key belongs. */
    private int place(K key) {
        return Math.floorMod(key.hashCode(), table.length);
    }

    /** Returns the entry with this key, or null if there is none. */
    private Entry<K, V> find(K key) {
        Entry<K, V> e = table[place(key)];
        while (e != null && !e.key.equals(key)) {
            e = e.next;
        }
        return e;
    }

    @Override
    public V get(K key) {
        Entry<K, V> e = find(key);
        return (e == null) ? null : e.value;
    }

    @Override
    public boolean containsKey(K key) {
        return find(key) != null;
    }

    @Override
    public V put(K key, V value) {
        Entry<K, V> e = find(key);
        if (e != null) {                        // the key is known: replace its value
            V old = e.value;
            e.value = value;
            return old;
        }
        int i = place(key);
        table[i] = new Entry<>(key, value, table[i]);   // new first entry of chain i
        size++;
        if (size > MAX_LOAD * table.length) {
            rehash(2 * table.length + 1);
        }
        return null;
    }

    @Override
    public V remove(K key) {
        int i = place(key);
        Entry<K, V> previous = null;
        Entry<K, V> e = table[i];
        while (e != null && !e.key.equals(key)) {
            previous = e;
            e = e.next;
        }
        if (e == null) {
            return null;
        }
        if (previous == null) {                 // e is the first entry of its chain
            table[i] = e.next;
        } else {
            previous.next = e.next;
        }
        size--;
        return e.value;
    }

    @Override
    public int size() {
        return size;
    }

    /** Moves every entry into a new table with the given number of places. */
    private void rehash(int places) {
        Entry<K, V>[] old = table;
        table = newTable(places);
        for (Entry<K, V> first : old) {
            Entry<K, V> e = first;
            while (e != null) {
                Entry<K, V> rest = e.next;      // remember the rest of the old chain
                int i = place(e.key);           // place() now uses the new length
                e.next = table[i];
                table[i] = e;
                e = rest;
            }
        }
    }
}
