import java.util.Scanner;

/**
   Reads up to 20 quiz scores into a partially filled array,
   stopping at -1, then reports the total, average, highest
   and lowest scores, and the scores above the average.
*/
public class QuizScores
{
   public static void main(String[] args)
   {
      final int MAX = 20;
      int[] scores = new int[MAX];   // Room for MAX scores
      int count = 0;                 // How many are actually used
      Scanner keyboard = new Scanner(System.in);

      System.out.print("Score (-1 to stop): ");
      int score = keyboard.nextInt();
      while (score != -1 && count < MAX)
      {
         scores[count] = score;
         count++;
         System.out.print("Score (-1 to stop): ");
         score = keyboard.nextInt();
      }

      if (count == 0)
      {
         System.out.println("No scores entered.");
         return;
      }

      double average = (double) total(scores, count) / count;
      System.out.println("Total:   " + total(scores, count));
      System.out.println("Average: " + average);
      System.out.println("Highest: " + highest(scores, count));
      System.out.println("Lowest:  " + lowest(scores, count));

      int[] good = aboveAverage(scores, count, average);
      System.out.print("Above average:");
      for (int s : good)
         System.out.print(" " + s);
      System.out.println();
   }

   /** Returns the sum of the first count elements. */
   public static int total(int[] a, int count)
   {
      int sum = 0;                      // Accumulator
      for (int i = 0; i < count; i++)
         sum += a[i];
      return sum;
   }

   /** Returns the highest of the first count elements. */
   public static int highest(int[] a, int count)
   {
      int high = a[0];                  // Start with the first element
      for (int i = 1; i < count; i++)
         if (a[i] > high)
            high = a[i];
      return high;
   }

   /** Returns the lowest of the first count elements. */
   public static int lowest(int[] a, int count)
   {
      int low = a[0];
      for (int i = 1; i < count; i++)
         if (a[i] < low)
            low = a[i];
      return low;
   }

   /** Returns a new array holding the scores above avg. */
   public static int[] aboveAverage(int[] a, int count, double avg)
   {
      int n = 0;                        // First pass: how many?
      for (int i = 0; i < count; i++)
         if (a[i] > avg)
            n++;

      int[] result = new int[n];        // Second pass: copy them
      int k = 0;
      for (int i = 0; i < count; i++)
         if (a[i] > avg)
         {
            result[k] = a[i];
            k++;
         }
      return result;                    // Return the reference
   }
}
