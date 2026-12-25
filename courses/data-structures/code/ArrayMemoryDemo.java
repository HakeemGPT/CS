import java.util.Arrays;

/** Addresses, shared arrays, copies, empty places and a bad index. */
public class ArrayMemoryDemo {

    /** Where element index begins, if element 0 begins at start. */
    public static long addressOf(long start, int index, int elementSize) {
        return start + (long) index * elementSize;
    }

    public static void main(String[] args) {
        int[] marks = {72, 91, 85, 60, 78};
        long start = 5000;                  // invented: Java does not show real addresses
        for (int i = 0; i < marks.length; i++) {
            System.out.println("marks[" + i + "] = " + marks[i]
                    + " at address " + addressOf(start, i, Integer.BYTES));
        }

        int[] same = marks;                             // a second name for one array
        int[] copy = Arrays.copyOf(marks, marks.length);    // a second array
        same[0] = 100;
        copy[1] = 0;
        System.out.println("marks " + Arrays.toString(marks));
        System.out.println("copy  " + Arrays.toString(copy));

        String[] names = new String[3];
        names[0] = "Amal";
        System.out.println("names " + Arrays.toString(names));

        try {
            marks[5] = 66;
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("marks[5] does not exist, length is " + marks.length);
        }
    }
}
