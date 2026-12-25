/** A hash table without chains: a key whose place is taken moves on to the next free place. */
public class ProbingMap<K, V> implements SimpleMap<K, V> {

    /** Marks a place whose key was removed. */
    private static final Object DELETED = new Object();

    private Object[] keys = new Object[11];     // null (never used), DELETED, or a key
    private Object[] values = new Object[11];   // values[i] belongs to keys[i]
    private int size = 0;                       // places that hold a key
    private int used = 0;                       // places that are not null; at most half

    private int place(Object key) {
        return Math.floorMod(key.hashCode(), keys.length);
    }

    /** Returns the index at which key is stored, or -1 if it is not there. */
    private int find(K key) {
        int i = place(key);
        while (keys[i] != null) {               // a marker does not stop the search
            if (keys[i].equals(key)) {
                return i;
            }
            i = (i + 1) % keys.length;          // after the last place comes place 0
        }
        return -1;
    }

    /** Returns the first place for a new key: one that is null or DELETED. */
    private int firstFree(Object key) {
        int i = place(key);
        while (keys[i] != null && keys[i] != DELETED) {
            i = (i + 1) % keys.length;
        }
        return i;
    }

    @Override
    @SuppressWarnings("unchecked")
    public V get(K key) {
        int i = find(key);
        return (i == -1) ? null : (V) values[i];
    }

    @Override
    public boolean containsKey(K key) {
        return find(key) != -1;
    }

    @Override
    @SuppressWarnings("unchecked")
    public V put(K key, V value) {
        int i = find(key);
        if (i != -1) {                          // the key is known: replace its value
            V old = (V) values[i];
            values[i] = value;
            return old;
        }
        if (2 * (used + 1) > keys.length) {     // more than half would be in use
            boolean grow = 4 * size > keys.length;
            rehash(grow ? 2 * keys.length + 1 : keys.length);
        }
        i = firstFree(key);
        if (keys[i] == null) {
            used++;
        }
        keys[i] = key;
        values[i] = value;
        size++;
        return null;
    }

    @Override
    @SuppressWarnings("unchecked")
    public V remove(K key) {
        int i = find(key);
        if (i == -1) {
            return null;
        }
        V old = (V) values[i];
        keys[i] = DELETED;                      // not null: see the lesson
        values[i] = null;
        size--;
        return old;
    }

    @Override
    public int size() {
        return size;
    }

    /** Moves every key into a new table and leaves the markers behind. */
    private void rehash(int places) {
        Object[] oldKeys = keys;
        Object[] oldValues = values;
        keys = new Object[places];
        values = new Object[places];
        for (int j = 0; j < oldKeys.length; j++) {
            if (oldKeys[j] != null && oldKeys[j] != DELETED) {
                int i = firstFree(oldKeys[j]);
                keys[i] = oldKeys[j];
                values[i] = oldValues[j];
            }
        }
        used = size;
    }
}
