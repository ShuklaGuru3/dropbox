package org.example;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DropboxApplication {
    public static void main(String[] args) {
        SpringApplication.run(DropboxApplication.class, args);
    }
}

/*
Multiple users ~ we have to share the files between users
1 -> give a read or write access to a set of users
2 -> resume -> link to read -> globally


users -> email, id

we can assume that whatever file we have uploaded on dropbox it is there

file in dropbox -> pool of files
each file will have its properties -> default_access -> no one/restricted, read only

access to that -------->   abc -> by default ->
resume_gps -> anyone with the link access -> 100s
resume_gps -> allowed nikhil to edit the file ->


file_access -> id, file_id, user_id, curr_access -> restricted/read to all / comment for all / edit to all

file_owners -> id, file_id, owner_id

assume : deployed on ec2
load balancers, asg

  req -> user_id -> authN with tokens, file details -> file id we'll from the param,
  third_person_id, type of access : editor/commentor/viewer

user_id exists
owner is linked to the file

third_person exists -> create entry // abcd@yahoo.com -> login via mail -> authN,
third_person does not exists -> crate a new entry with this email -> unregistered_user -> email, file id
tomorrow -> cron job setup or something,

tradeoff -> creating ghost users in the system



login page -> side panel that can contain multiple sections of file
1) your files / uploaded by you/ owner by you
2) shared with me / not uploaded by you by someone else / shared with you / some access is given to you (e/c/v)

GET api call to


 */