/**
   An exception that nobody catches, and the stack trace it prints.
*/
public class TraceDemo
{
   public static void main(String[] args)
   {
      int[] none = new int[0];
      System.out.println("Calling average...");
      System.out.println(average(none));
      System.out.println("End of main");
   }

   public static int average(int[] values)
   {
      return total(values) / values.length;   // Divides by zero
   }

   public static int total(int[] values)
   {
      int sum = 0;
      for (int v : values)
         sum += v;
      return sum;
   }
}
