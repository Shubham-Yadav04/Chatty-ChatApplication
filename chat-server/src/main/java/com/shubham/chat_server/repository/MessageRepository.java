package com.shubham.chat_server.repository;

import com.shubham.chat_server.Enum.MessageStatus;
import com.shubham.chat_server.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message,String> {
    @Modifying
    @Query("""
    UPDATE Message m
    SET m.status = :status
    WHERE m.messageId = :messageId
      AND m.receiver.userId = :receiverId
""")
    int updateStatusByIdAndReceiver(
            @Param("messageId") String messageId,
            @Param("status") MessageStatus status,
            @Param("receiverId") String receiverId
    );

    @Modifying
    @Query("""
    UPDATE Message m
    SET m.status = :status
    WHERE m.messageId IN :ids
      AND m.receiver.userId = :receiverId
""")
    int updateStatusByIdsAndReceiver(
            @Param("ids") List<String> ids,
            @Param("status") MessageStatus status,
            @Param("receiverId") String receiverId
    );
}
