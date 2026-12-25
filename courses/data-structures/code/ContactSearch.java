/** Looks for names in the same data arranged in two ways, and counts the steps. */
public class ContactSearch {

    /** Looks at one name after another. Returns how many names it looked at. */
    public static int stepsUnsorted(String[] names, String wanted) {
        int steps = 0;
        for (int i = 0; i < names.length; i++) {
            steps++;
            if (names[i].equals(wanted)) {
                return steps;
            }
        }
        return steps;                       // not found: every name was checked
    }

    /** Looks at the middle name and drops the wrong half. The array must be sorted. */
    public static int stepsSorted(String[] names, String wanted) {
        int steps = 0;
        int first = 0;
        int last = names.length - 1;
        while (first <= last) {
            int middle = (first + last) / 2;
            steps++;
            int order = names[middle].compareTo(wanted);
            if (order == 0) {
                return steps;
            } else if (order < 0) {
                first = middle + 1;         // wanted comes later
            } else {
                last = middle - 1;          // wanted comes earlier
            }
        }
        return steps;                       // not found: nothing is left
    }

    public static void main(String[] args) {
        String[] unsorted = {"Omar", "Amal", "Rami", "Dana", "Hadi", "Yara",
                             "Basel", "Lina", "Sami", "Huda", "Karim", "Nour"};
        String[] sorted = {"Amal", "Basel", "Dana", "Hadi", "Huda", "Karim",
                           "Lina", "Nour", "Omar", "Rami", "Sami", "Yara"};
        String[] wanted = {"Omar", "Lina", "Nour", "Zaid"};

        System.out.println("Name  Unsorted  Sorted");
        for (String name : wanted) {
            System.out.printf("%-6s%8d%8d%n", name,
                    stepsUnsorted(unsorted, name), stepsSorted(sorted, name));
        }
    }
}
