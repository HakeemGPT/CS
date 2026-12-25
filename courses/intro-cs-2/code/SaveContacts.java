import java.io.*;

/**
   Serializes two Contact objects to a file, then reads them back.
*/
public class SaveContacts
{
   public static void main(String[] args)
         throws IOException, ClassNotFoundException
   {
      Contact[] list = { new Contact("Huda", 214), new Contact("Omar", 305) };

      ObjectOutputStream out =
         new ObjectOutputStream(new FileOutputStream("contacts.dat"));
      for (Contact c : list)
         out.writeObject(c);                          // Serialize
      out.close();
      System.out.println("Saved " + list.length + " contacts");

      ObjectInputStream in =
         new ObjectInputStream(new FileInputStream("contacts.dat"));
      for (int i = 0; i < list.length; i++)
      {
         Contact c = (Contact) in.readObject();       // Deserialize
         System.out.println(c);
      }
      in.close();
   }
}
