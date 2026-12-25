using UnityEngine;

// Build step 16: put this on the object that has the music's Audio Source.
// It keeps the music playing when a new scene loads, and makes sure
// there is only ever one music player.
public class BackgroundMusic : MonoBehaviour
{
    private static BackgroundMusic backgroundMusic;   // the one that is playing

    void Awake()
    {
        if (backgroundMusic == null)
        {
            // The first music player: keep it, and do not destroy it on a scene change.
            backgroundMusic = this;
            DontDestroyOnLoad(gameObject);
        }
        else
        {
            // A second copy (for example when the level is loaded again): remove it.
            Destroy(gameObject);
        }
    }
}
