import java.util.Arrays;

/** Uses ArrayTools on a line of patients in a clinic. */
public class ShiftDemo {
    public static void main(String[] args) {
        String[] line = {"Amal", "Basel", "Hadi", "Lina", null, null};
        int size = 4;
        System.out.println(size + " " + Arrays.toString(line));

        ArrayTools.insertAt(line, size, 2, "Dana");
        size++;
        System.out.println(size + " " + Arrays.toString(line));

        String first = ArrayTools.removeAt(line, size, 0);
        size--;
        System.out.println(size + " " + Arrays.toString(line) + " out: " + first);

        String second = ArrayTools.removeAndFill(line, size, 0);
        size--;
        System.out.println(size + " " + Arrays.toString(line) + " out: " + second);

        try {
            ArrayTools.insertAt(line, size, 4, "Omar");
        } catch (IndexOutOfBoundsException e) {
            System.out.println("refused: " + e.getMessage());
        }
    }
}
