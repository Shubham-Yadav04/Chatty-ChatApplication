package com.shubham.chat_server.services;

import com.shubham.chat_server.model.Message;
import com.shubham.chat_server.Enum.MessageStatus;
import com.shubham.chat_server.model.User;
import com.shubham.chat_server.repository.MessageRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class MessageServices {
    @Autowired
    MessageRepository messageRepository;

    public Message getMessage( String messageId){
        return messageRepository.findById(messageId).get();
    }
    public Optional<Message> findMessage(String messageId) {
        return messageRepository.findById(messageId);
    }
    public User getSender( String messageId){
        Message message= messageRepository.findById(messageId).get();
        return message.getSender();
    }

    public User getReceiver( String messageId){
        Message message= messageRepository.findById(messageId).get();
        return message.getReceiver();
    }

//    public ChatRoom getChatRoom( String messageId){
//        Message message= messageRepository.findById(messageId).get();
//        if(message!=null){
//            return message.getChatRoom();
//        }
//        return null;
//    }
    public MessageStatus getMessageStatus( String messageId){
        Message message= messageRepository.findById(messageId).get();
        return message.getStatus();
    }
    public Message saveMessage(Message message){
        return messageRepository.save(message);
    }
@Transactional
public boolean markMessageDelivery(String messageId, String receiverId) {
    return messageRepository.updateStatusByIdAndReceiver(
            messageId,
            MessageStatus.DELIVERED,
            receiverId
    ) == 1;
}

@Transactional
public boolean markMessageSeen(String messageId, String receiverId) {
    return messageRepository.updateStatusByIdAndReceiver(
            messageId,
            MessageStatus.SEEN,
            receiverId
    ) == 1;
}

@Transactional
public int markMessagesSeen(List<String> messageIds, String receiverId) {
    if (messageIds.isEmpty()) {
        return 0;
    }
    return messageRepository.updateStatusByIdsAndReceiver(
            messageIds,
            MessageStatus.SEEN,
            receiverId
    );
}
}
