/** Finds the largest item of an array, for any type that can be compared. */
public class Largest {

    /** Returns the largest item. The array must have at least one item, and no nulls. */
    public static <T extends Comparable<T>> T largest(T[] items) {
        T best = items[0];
        for (int i = 1; i < items.length; i++) {
            if (items[i].compareTo(best) > 0) {
                best = items[i];
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Integer[] marks = {72, 91, 85};
        String[] names = {"Dana", "Yara", "Omar"};
        System.out.println("Highest mark: " + largest(marks));
        System.out.println("Last name in the alphabet: " + largest(names));
    }
}
