/**
   Stores the quiz marks of three students in a
   two-dimensional array: one row per student,
   one column per quiz. Displays each student's
   average (a row) and each quiz's average (a column).
*/
public class ClassMarks
{
   public static void main(String[] args)
   {
      String[] names = { "Lina", "Omar", "Rana" };
      int[][] marks = { { 78, 85, 92, 89 },     // Row 0: Lina
                        { 65, 72, 70, 81 },     // Row 1: Omar
                        { 90, 94, 88, 96 } };   // Row 2: Rana

      showArray(marks);

      // Row averages: the outer loop picks a row.
      for (int row = 0; row < marks.length; row++)
      {
         int total = 0;
         for (int col = 0; col < marks[row].length; col++)
            total += marks[row][col];
         System.out.printf("%s's average: %.1f%n",
                           names[row], (double) total / marks[row].length);
      }

      // Column averages: the outer loop picks a column.
      for (int col = 0; col < marks[0].length; col++)
      {
         int total = 0;
         for (int row = 0; row < marks.length; row++)
            total += marks[row][col];
         System.out.printf("Quiz %d average: %.1f%n",
                           col + 1, (double) total / marks.length);
      }
   }

   /** Displays a 2D int array, one row per line. */
   public static void showArray(int[][] array)
   {
      for (int row = 0; row < array.length; row++)
      {
         for (int col = 0; col < array[row].length; col++)
            System.out.print(array[row][col] + " ");
         System.out.println();
      }
   }
}
