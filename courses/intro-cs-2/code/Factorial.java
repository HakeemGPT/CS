/**
   Two recursive methods: a countdown and the factorial.
*/
public class Factorial
{
   public static void main(String[] args)
   {
      countdown(3);
      System.out.println(factorial(5));
      System.out.println(factorial(0));
   }

   public static void countdown(int n)
   {
      if (n == 0)
         System.out.println("Go!");
      else
      {
         System.out.println(n);
         countdown(n - 1);                  // Calls itself
      }
   }

   public static int factorial(int n)
   {
      if (n == 0)
         return 1;                          // Base case
      else
         return n * factorial(n - 1);       // Recursive case
   }
}
